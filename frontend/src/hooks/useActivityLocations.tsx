import { useEffect } from "react";
import type {
  IActivity,
  ActivityVenue,
  ActivitySportType,
} from "@/services/activity.service";
import type { ISportType } from "@/services/sporttype.service";

interface LocationState {
  latitude: number;
  longitude: number;
}

interface CustomHostedLocation extends LocationState {
  sportType: string;
  address: string;
}
export interface HostedLocation {
  latitude: number;
  longitude: number;
  sportType: string;
  address: string;
  venueName?: string;
  isCustomLocation: boolean;
  isPersistent: boolean;
  venueId?: string;
}

// Utility function to detect if a venue is a custom location
const isCustomVenue = (venue: ActivityVenue): boolean => {
  if (typeof venue === "string") {
    return false; // String venues are venue IDs, not custom locations
  }

  if (!venue._id) {
    return true;
  }


  if (
    venue.name === "Custom Location" ||
    venue.address === "Custom Location" ||
    (venue.address?.includes("Custom") ?? false)
  ) {
    return true;
  }

  if (
    venue.name !== undefined &&
    venue.address !== undefined &&
    venue.name === venue.address &&
    venue.name.length > 10
  ) {
    return true;
  }

  if (
    venue.name !== undefined &&
    /^\d+\s/.test(venue.name) &&
    (venue.name.split(',').length >= 2 ||
     (venue.name.includes("Germany") || venue.name.includes("Deutschland")))
  ) {
    return true;
  }
  return false;
};

// Utility function to extract sport type name
const getSportTypeName = (
  sportType: ActivitySportType,
  allSportTypes: ISportType[]
): string => {
  if (
    typeof sportType === "object" &&
    sportType !== null &&
    "sportName" in sportType
  ) {
    return sportType.sportName;
  }

  if (typeof sportType === "string") {
    const foundSportType = allSportTypes.find(
      (sport) => sport._id === sportType
    );
    if (foundSportType) {
      return foundSportType.sportName;
    }
  }

  return "General";
};

const arraysEqual = <T,>(a: T[], b: T[]): boolean => {
  return JSON.stringify(a) === JSON.stringify(b);
};

export const useActivityLocations = (
  hostedActivities: IActivity[],
  allSportTypes: ISportType[],
  setHostedVenueLocations: React.Dispatch<
    React.SetStateAction<LocationState[]>
  >,
  setCustomHostedLocations: React.Dispatch<
    React.SetStateAction<CustomHostedLocation[]>
  >
) => {
  useEffect(() => {
    if (hostedActivities.length > 0 && allSportTypes.length > 0) {
      const venueLocations: LocationState[] = [];
      const customLocations: CustomHostedLocation[] = [];

      hostedActivities.forEach((activity) => {
        const venue = activity.venue;

        // Skip if venue is just a string ID or doesn't have location
        if (typeof venue === "string" || !venue.location) {
          return;
        }

        if (isCustomVenue(venue)) {
          const sportType = getSportTypeName(activity.sportType, allSportTypes);

          customLocations.push({
            latitude: venue.location.latitude,
            longitude: venue.location.longitude,
            sportType: sportType,
            address: venue.address || venue.name || "Custom Location",
          });
        } else {
          venueLocations.push({
            latitude: venue.location.latitude,
            longitude: venue.location.longitude,
          });
        }
      });

      // Only update state if arrays actually changed
      setHostedVenueLocations((prev) => {
        if (!arraysEqual(prev, venueLocations)) {
          return venueLocations;
        }
        return prev;
      });

      setCustomHostedLocations((prev) => {
        if (!arraysEqual(prev, customLocations)) {
          return customLocations;
        }
        return prev;
      });
    } else if (hostedActivities.length === 0) {
      // If no hosted activities, clear the arrays only if they're not already empty
      setHostedVenueLocations((prev) => (prev.length > 0 ? [] : prev));
      setCustomHostedLocations((prev) => (prev.length > 0 ? [] : prev));
    }
  }, [
    hostedActivities,
    allSportTypes,
    setHostedVenueLocations,
    setCustomHostedLocations,
  ]);
};
export const useHostedLocations = (
  hostedActivities: IActivity[],
  allSportTypes: ISportType[],
  setHostedLocations: React.Dispatch<React.SetStateAction<HostedLocation[]>>
) => {
  useEffect(() => {
    if (hostedActivities.length > 0 && allSportTypes.length > 0) {
      const persistentHostedLocations: HostedLocation[] = [];

      hostedActivities.forEach((activity) => {
        const venue = activity.venue;

        // Skip if venue is just a string ID or doesn't have location
        if (typeof venue === "string" || !venue.location) {
          return;
        }

        const sportType = getSportTypeName(activity.sportType, allSportTypes);
        const isCustom = isCustomVenue(venue);

        persistentHostedLocations.push({
          latitude: venue.location.latitude,
          longitude: venue.location.longitude,
          sportType: sportType,
          address:
            venue.address ||
            venue.name ||
            (isCustom ? "Custom Location" : "Venue"),
          venueName: venue.name || (isCustom ? "Custom Location" : "Venue"), // Preserve original venue name
          isCustomLocation: isCustom,
          isPersistent: true, // All hosted activities are persistent
          venueId: isCustom ? undefined : venue._id,
        });
      });

      // Update state while preserving temporary locations
      setHostedLocations((prev) => {
        // Keep existing temporary locations (not persistent)
        const temporaryLocations = prev.filter((loc) => !loc.isPersistent);
        
        // Combine temporary locations with new persistent locations
        const newHostedLocations = [...temporaryLocations, ...persistentHostedLocations];
        
        // Only update if array actually changed
        if (!arraysEqual(prev, newHostedLocations)) {
          return newHostedLocations;
        }
        return prev;
      });
    } else if (hostedActivities.length === 0) {
      // If no hosted activities, only clear persistent locations, keep temporary ones
      setHostedLocations((prev) => {
        const temporaryLocations = prev.filter((loc) => !loc.isPersistent);
        return temporaryLocations.length !== prev.length ? temporaryLocations : prev;
      });
    }
  }, [hostedActivities, allSportTypes, setHostedLocations]);
};
