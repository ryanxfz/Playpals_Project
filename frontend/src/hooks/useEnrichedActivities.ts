import { useEffect, useRef, useState } from "react";
import type { IActivity } from "@/services/activity.service";
import type { IVenue } from "@/services/venue.service";
import type { ISportType } from "@/services/sporttype.service";
import { venueService } from "@/services/venue.service";
import { sportTypeService } from "@/services/sporttype.service";

export interface ActivityVenue extends IActivity {
  venueDetails: IVenue;
  sportTypeDetails: ISportType;
  playerCount: number;
}

export function useEnrichedActivities(availableActivities: IActivity[]) {
  const [activities, setActivities] = useState<ActivityVenue[]>([]);
  const processedActivityIds = useRef<Set<string>>(new Set());
  const isProcessing = useRef(false);

  useEffect(() => {
    const fetchAllData = async () => {
      if (isProcessing.current) return;

      const currentActivityIds = new Set(
        availableActivities
          .map((a) => a._id)
          .filter((id): id is string => Boolean(id))
      );

      const needsProcessing =
        currentActivityIds.size !== processedActivityIds.current.size ||
        Array.from(currentActivityIds).some(
          (id) => !processedActivityIds.current.has(id)
        );

      if (!needsProcessing) return;

      isProcessing.current = true;

      if (availableActivities.length === 0) {
        setActivities([]);
        processedActivityIds.current.clear();
        isProcessing.current = false;
        return;
      }

      const venueMap = new Map<string, IVenue>();
      const sportTypeMap = new Map<string, ISportType>();

      const venueIds = new Set<string>();
      const sportTypeIds = new Set<string>();

      availableActivities.forEach((activity) => {
        if (typeof activity.venue === "string") {
          venueIds.add(activity.venue);
        }
        if (typeof activity.sportType === "string") {
          sportTypeIds.add(activity.sportType);
        }
      });

      try {
        // Fetch venues
        const venuePromises = Array.from(venueIds).map(async (id) => {
          try {
            const venue = await venueService.getVenueById(id);
            venueMap.set(id, venue);
          } catch (error) {
            console.error(`Error fetching venue ${id}:`, error);
          }
        });

        // Fetch sport types
        const sportTypePromises = Array.from(sportTypeIds).map(async (id) => {
          try {
            const sportType = await sportTypeService.getSportTypeById(id);
            sportTypeMap.set(id, sportType);
          } catch (error) {
            console.error(`Error fetching sport type ${id}:`, error);
          }
        });

        await Promise.all([...venuePromises, ...sportTypePromises]);

        const processedActivities = availableActivities
          .filter((activity) => Boolean(activity._id))
          .map((activity) => {
            try {
              // Process venue
              let venueData: IVenue | null = null;
              if (typeof activity.venue === "string") {
                venueData = venueMap.get(activity.venue) || null;
                if (!venueData) return null;
              } else if (activity.venue && typeof activity.venue === "object") {
                venueData = activity.venue as unknown as IVenue;
              } else {
                return null;
              }

              // Process sport type
              let sportTypeData: ISportType | null = null;
              if (typeof activity.sportType === "string") {
                sportTypeData = sportTypeMap.get(activity.sportType) || null;
                if (!sportTypeData) return null;
              } else {
                sportTypeData = activity.sportType as ISportType;
              }

              const playerCount =
                typeof (activity as { playerCount?: number }).playerCount ===
                "number"
                  ? (activity as { playerCount?: number }).playerCount!
                  : 0;

              return {
                ...activity,
                date: new Date(activity.date),
                venueDetails: venueData,
                sportTypeDetails: sportTypeData,
                playerCount,
              };
            } catch (e) {
              console.error(`Failed to process activity ${activity._id}:`, e);
              return null;
            }
          })
          .filter((a): a is ActivityVenue => a !== null);

        setActivities(processedActivities);

        // Update processed IDs
        processedActivityIds.current = currentActivityIds;
      } catch (error) {
        console.error("Error in batch fetching data:", error);
      } finally {
        isProcessing.current = false;
      }
    };

    fetchAllData();
  }, [availableActivities]);

  // Expose a way to clear processed IDs (for after join)
  const clearProcessed = () => processedActivityIds.current.clear();

  return { activities, clearProcessed };
}
