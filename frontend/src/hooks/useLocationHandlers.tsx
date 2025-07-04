import { useCallback } from "react";
import type { GameFormRef } from "@/common/host/GameForm";

interface CustomLocation {
  address: string;
  latitude: number;
  longitude: number;
}

interface LocationState {
  latitude: number;
  longitude: number;
}

interface CustomHostedLocation extends LocationState {
  sportType: string;
  address: string;
}

// Utility function to calculate distance between two coordinates
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  return Math.sqrt(Math.pow(lat1 - lat2, 2) + Math.pow(lon1 - lon2, 2));
};

// Utility function to check if a location is persistent (from hosted games)
export const isPersistentLocation = (
  customLocation: CustomHostedLocation,
  hostedVenueLocations: LocationState[]
): boolean => {
  return hostedVenueLocations.some((hostedLoc) => {
    const distance = calculateDistance(
      hostedLoc.latitude,
      hostedLoc.longitude,
      customLocation.latitude,
      customLocation.longitude
    );
    return distance < 0.001;
  });
};

export const useLocationHandlers = (
  gameFormRef: React.RefObject<GameFormRef | null>,
  hostedVenueLocations: LocationState[],
  setCustomHostedLocations: React.Dispatch<
    React.SetStateAction<CustomHostedLocation[]>
  >,
  setEnableLocationPicker: React.Dispatch<React.SetStateAction<boolean>>
) => {
  const handleChooseLocation = useCallback(
    (location: CustomLocation) => {
      if (!gameFormRef.current) return;

      gameFormRef.current.handleLocationFromMap(location);

      // Get the current sport type from the form - with fallback
      let currentSportType = "General";
      try {
        currentSportType =
          gameFormRef.current.getCurrentSportType() || "General";
      } catch (error) {
        console.warn("Error getting sport type:", error);
      }

      // Add to custom hosted locations for immediate visual feedback
      const newCustomLocation: CustomHostedLocation = {
        latitude: location.latitude,
        longitude: location.longitude,
        sportType: currentSportType,
        address: location.address,
      };

      setCustomHostedLocations((prev) => {
        // Keep persistent locations and add new one
        const persistentLocations = prev.filter((customLoc) =>
          isPersistentLocation(customLoc, hostedVenueLocations)
        );
        return [...persistentLocations, newCustomLocation];
      });

      setEnableLocationPicker(false);
    },
    [
      gameFormRef,
      hostedVenueLocations,
      setCustomHostedLocations,
      setEnableLocationPicker,
    ]
  );

  const handleRemoveCustomLocation = useCallback(
    (latitude: number, longitude: number) => {
      setCustomHostedLocations((prev) => {
        return prev.filter((customLoc) => {
          const distance = calculateDistance(
            customLoc.latitude,
            customLoc.longitude,
            latitude,
            longitude
          );

          // If this location matches the one to remove
          if (distance < 0.001) {
            // Only remove if it's NOT persistent (i.e., it's temporary)
            return isPersistentLocation(customLoc, hostedVenueLocations);
          }

          // Keep all other locations
          return true;
        });
      });

      // Clear the form location field if this was the current location
      if (gameFormRef.current) {
        gameFormRef.current.clearCustomLocation();
      }
    },
    [gameFormRef, hostedVenueLocations, setCustomHostedLocations]
  );

  const toggleLocationPicker = useCallback(
    (enableLocationPicker: boolean) => {
      if (enableLocationPicker) {
        // Keep only persistent locations when canceling
        setCustomHostedLocations((prev) => {
          return prev.filter((customLoc) =>
            isPersistentLocation(customLoc, hostedVenueLocations)
          );
        });

        // Clear the form location field
        if (gameFormRef.current) {
          gameFormRef.current.clearCustomLocation();
        }
      }
      setEnableLocationPicker(!enableLocationPicker);
    },
    [
      gameFormRef,
      hostedVenueLocations,
      setCustomHostedLocations,
      setEnableLocationPicker,
    ]
  );

  const handleClearCustomLocation = useCallback(() => {
    // Clear only temporary custom locations (not persistent ones)
    setCustomHostedLocations((prev) => {
      return prev.filter((customLoc) =>
        isPersistentLocation(customLoc, hostedVenueLocations)
      );
    });

    // Turn off location picker
    setEnableLocationPicker(false);
  }, [hostedVenueLocations, setCustomHostedLocations, setEnableLocationPicker]);

  return {
    handleChooseLocation,
    handleRemoveCustomLocation,
    toggleLocationPicker,
    handleClearCustomLocation,
  };
};
