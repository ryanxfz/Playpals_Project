import { useEffect, useState, useRef } from "react";
import MapComponent from "../common/map/MapComponent";
import FindGameCard from "@/find/FindGameCard";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import RadiusSelector from "@/common/filter/RadiusSelector";
import ProtectedPageWrapper from "@/components/ui/page-wrapper";
import type { IActivity } from "@/services/activity.service";
import type { IVenue } from "@/services/venue.service";
import type { ISportType } from "@/services/sporttype.service";
import { useAuth } from "@/hooks/useAuth";
import { useFindActivity } from "@/hooks/useActivities";
import { calculateDistance } from "@/lib/utils";
import { venueService } from "@/services/venue.service";
import { sportTypeService } from "@/services/sporttype.service";
import { userActivityService } from "@/services/useractivity.service";
import { SportTypeSelector } from "@/common/filter/SportTypeSelector";
import { updatePastActivitiesStatus } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { useJoinActivity } from "@/hooks/useActivities";

interface ActivityVenue extends IActivity {
  venueDetails: IVenue;
  sportTypeDetails: ISportType;
  playerCount: number;
}

export default function FindGames() {
  const auth = useAuth();
  const joinActivityMutation = useJoinActivity();
  const { user } = auth;
  const { data: availableActivities = [], refetch } = useFindActivity(user?._id);

  const [activities, setActivities] = useState<ActivityVenue[]>([]);
  const [mapViewState, setMapViewState] = useState({
    longitude: 8.6512, // default di lui
    latitude: 49.8728, // default di lui
    zoom: 13,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [radius, setRadius] = useState(5); //default radius in km
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [selectedSportType, setSelectedSportType] = useState("");
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(
    null
  );

  const dataFetchedRef = useRef(false);

  const queryClient = useQueryClient();

  useEffect(() => {
    updatePastActivitiesStatus()
      .then((count) => {
        if (count > 0) {
          queryClient.invalidateQueries({ queryKey: ["activities"] });
        }
      })
      .catch((error) => console.error("Failed to update activities:", error));
  }, []);

  useEffect(() => {
    if (
      dataFetchedRef.current &&
      availableActivities.length === activities.length
    ) {
      return; // Skip fetching if data is already loaded
    }
    const fetchAllData = async () => {
      const venueMap = new Map<string, IVenue>();
      const sportTypeMap = new Map<string, ISportType>();
      const playerCountMap = new Map<string, number>();

      const venueIds = new Set<string>();
      const sportTypeIds = new Set<string>();
      const activityIds = new Set<string>();

      availableActivities.forEach((activity) => {
        if (typeof activity.venue === "string") {
          venueIds.add(activity.venue);
        }

        if (typeof activity.sportType === "string") {
          sportTypeIds.add(activity.sportType);
        }

        if (activity._id) {
          activityIds.add(activity._id);
        }
      });

      try {
        const venuePromises = Array.from(venueIds).map(async (id) => {
          try {
            const venue = await venueService.getVenueById(id);
            venueMap.set(id, venue);
          } catch (error) {
            console.error(`Error fetching venue ${id}:`, error);
          }
        });

        const sportTypePromises = Array.from(sportTypeIds).map(async (id) => {
          try {
            const sportType = await sportTypeService.getSportTypeById(id);
            sportTypeMap.set(id, sportType);
          } catch (error) {
            console.error(`Error fetching sport type ${id}:`, error);
          }
        });

        const playerCountPromises = Array.from(activityIds).map(async (id) => {
          try {
            const joinedUsers = await userActivityService.getJoinedUsers(id);
            playerCountMap.set(id, joinedUsers.length);
          } catch (error) {
            console.error(`Error fetching joined users for ${id}:`, error);
          }
        });

        // Wait for all fetches to complete
        await Promise.all([
          ...venuePromises,
          ...sportTypePromises,
          ...playerCountPromises,
        ]);

        // Process all activities with fetched data
        const processedActivities = availableActivities
          .map((activity) => {
            try {
              // Process venue
              let venueData: IVenue | null = null;
              if (typeof activity.venue === "string") {
                venueData = venueMap.get(activity.venue) || null;
                if (!venueData) return null;
              } else if (
                activity.venue &&
                typeof activity.venue === "object" &&
                "name" in activity.venue &&
                "address" in activity.venue &&
                "location" in activity.venue
              ) {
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

              // Get player count
              if (!activity._id) return null;
              const playerCount = playerCountMap.get(activity._id) || 0;

              return {
                ...activity,
                date: new Date(activity.date),
                venueDetails: venueData,
                sportTypeDetails: sportTypeData,
                playerCount: playerCount,
              };
            } catch (e) {
              console.error(`Failed to process activity ${activity._id}:`, e);
              return null;
            }
          })
          .filter((a): a is ActivityVenue => a !== null);

        setActivities(processedActivities);

        // Mark data as fetched
        dataFetchedRef.current = true;
      } catch (error) {
        console.error("Error in batch fetching data:", error);
      }
    };

    fetchAllData();

    // Get user location (this won't cause re-renders of the whole component)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        console.warn("Unable to retrieve location:", error);
      }
    );
  }, [availableActivities]);

  // Filter activities based on radius
  // Filter activities based on radius AND search query
  const filteredActivities = activities.filter((activity) => {
    if (selectedSportType && selectedSportType !== "all") {
      // This is the key fix - only filter by sport type if not "all"
      if (activity.sportTypeDetails._id !== selectedSportType) {
        return false;
      }
    }

    // Radius filter
    if (userLocation) {
      const distance = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        activity.venueDetails.location.latitude,
        activity.venueDetails.location.longitude
      );
      if (distance > radius) return false;
    }

    // Search query filter
    if (searchQuery) {
      return (
        activity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.sportTypeDetails.sportName
          ?.toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        activity.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return true; // If no search query, keep all activities within radius
  });

  const markers = filteredActivities.map((activity) => ({
    id: activity._id,
    longitude: activity.venueDetails.location.longitude,
    latitude: activity.venueDetails.location.latitude,
    sport: activity.sportTypeDetails.sportName ?? "",
    label: activity.title,
    description: activity.description,
    isSelected: activity._id === selectedActivityId,
  }));

  const handleCardClick = (
    activityId: string,
    longitude: number,
    latitude: number
  ) => {
    setSelectedActivityId(activityId);
    setMapViewState((prevState) => ({
      ...prevState,
      longitude,
      latitude,
    }));
  };

const handleJoin = (e: React.MouseEvent, activityId: string) => {
  e.stopPropagation();
  if (!user?._id || !activityId) return;

  // Optimistic update - immediately update the UI
  setActivities(prevActivities => 
    prevActivities.map(activity => 
      activity._id === activityId 
        ? { ...activity, playerCount: activity.playerCount + 1 }
        : activity
    )
  );

  joinActivityMutation.mutate(
    {
      userId: user._id,
      activityId: activityId,
    },
    {
      onSuccess: () => {
        // Optionally refetch to ensure data consistency
        refetch();
      },
      onError: (error) => {
        // Revert the optimistic update on error
        setActivities(prevActivities => 
          prevActivities.map(activity => 
            activity._id === activityId 
              ? { ...activity, playerCount: activity.playerCount - 1 }
              : activity
          )
        );
        console.error('Failed to join activity:', error);
      }
    }
  );
};

  return (
    <ProtectedPageWrapper>
      <div className="flex flex-col gap-4">
        {/* Header Section */}
        <div className="flex flex-row justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold mb-2">Find Local Games</h1>
            <p className="text-sm text-gray-600 mb-4">
              Browse and join sports games happening around you.
            </p>
          </div>
          <div className="flex flex-row items-center gap-4">
            <div className="flex items-center gap-4">
              <SportTypeSelector
                value={selectedSportType}
                onValueChange={setSelectedSportType}
              />
            </div>
            {/* Radius Selector */}
            <div className="flex items-center gap-4">
              <RadiusSelector value={radius} onValueChange={setRadius} />
            </div>

            {/* Search Bar */}
            <div className="w-80">
              <Input
                type="text"
                placeholder="Search by sport type, name"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="focus-visible:border-transparent"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-row gap-6">
          <div className="flex-1">
            <div
              className="w-full rounded-lg overflow-hidden border"
              style={{
                height: "calc(100vh - 200px)",
              }}
            >
              <MapComponent
                markers={markers}
                showSportVenues={false}
                {...mapViewState}
                height="100%"
                width="100%"
              />
            </div>
          </div>

          <div className="w-80 flex flex-col">
            <h2 className="text-lg font-bold mb-4">Games Nearby</h2>
            <ScrollArea style={{ maxHeight: "calc(100vh - 250px)" }}>
              <div className="flex flex-col gap-4 pr-4">
                {filteredActivities.map((activity) => (
                  <FindGameCard
                    key={activity._id}
                    game={activity}
                    isSelected={activity._id === selectedActivityId}
                    onClick={() =>
                      handleCardClick(
                        activity._id || "",
                        activity.venueDetails.location.longitude,
                        activity.venueDetails.location.latitude
                      )
                    }
                    onJoin={(e) => handleJoin(e, activity._id!)}
                  />
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </ProtectedPageWrapper>
  );
}
