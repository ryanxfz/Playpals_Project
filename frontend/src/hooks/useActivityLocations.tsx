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
  isCustomLocation: boolean;
  isPersistent: boolean;
  venueId?: string;
}

// Utility function to detect if a venue is a custom location
const isCustomVenue = (venue: ActivityVenue): boolean => {
  if (typeof venue === "string") {
    return false; // String venues are venue IDs, not custom locations
  }

  return (
    !venue._id || // No database ID means custom location
    venue.name === "Custom Location" ||
    venue.address === "Custom Location" ||
    (venue.address?.includes("Custom") ?? false) ||
    // Check if venue name equals venue address (indicating a custom location)
    (venue.name !== undefined &&
      venue.address !== undefined &&
      venue.name === venue.address) ||
    // Check if the venue name looks like an address
    (venue.name !== undefined &&
      (venue.name.includes(",") ||
        venue.name.includes("Street") ||
        venue.name.includes("Str.") ||
        venue.name.includes("Road") ||
        venue.name.includes("Ave") ||
        venue.name.includes("Boulevard") ||
        venue.name.includes("Germany") ||
        venue.name.includes("Deutschland")))
  );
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
      const hostedLocations: HostedLocation[] = [];

      hostedActivities.forEach((activity) => {
        const venue = activity.venue;

        // Skip if venue is just a string ID or doesn't have location
        if (typeof venue === "string" || !venue.location) {
          return;
        }

        const sportType = getSportTypeName(activity.sportType, allSportTypes);
        const isCustom = isCustomVenue(venue);

        hostedLocations.push({
          latitude: venue.location.latitude,
          longitude: venue.location.longitude,
          sportType: sportType,
          address:
            venue.address ||
            venue.name ||
            (isCustom ? "Custom Location" : "Venue"),
          isCustomLocation: isCustom,
          isPersistent: true, // All hosted activities are persistent
          venueId: isCustom ? undefined : venue._id,
        });
      });

      // Only update state if array actually changed
      setHostedLocations((prev) => {
        if (!arraysEqual(prev, hostedLocations)) {
          return hostedLocations;
        }
        return prev;
      });
    } else if (hostedActivities.length === 0) {
      // If no hosted activities, clear the array only if it's not already empty
      setHostedLocations((prev) => (prev.length > 0 ? [] : prev));
    }
  }, [hostedActivities, allSportTypes, setHostedLocations]);
};
