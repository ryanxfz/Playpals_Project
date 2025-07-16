import { useCallback } from "react";
import type { GameFormRef } from "@/common/host/GameForm";
import type { HostedLocation } from "@/hooks/useActivityLocations";

interface CustomLocation {
  address: string;
  latitude: number;
  longitude: number;
  venueName?: string;
  sportType?: string;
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

export const isPersistentHostedLocation = (
  lat: number,
  lng: number,
  hostedLocations: HostedLocation[]
): boolean => {
  return hostedLocations.some((hostedLoc) => {
    if (!hostedLoc.isPersistent) return false;
    const distance = calculateDistance(
      hostedLoc.latitude,
      hostedLoc.longitude,
      lat,
      lng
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

// Location handlers for hosted locations management
export const useLocationHandlersWithHostedLocations = (
  gameFormRef: React.RefObject<GameFormRef | null>,
  setHostedLocations: React.Dispatch<React.SetStateAction<HostedLocation[]>>,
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

      // Add to hosted locations as temporary (non-persistent)
      const newHostedLocation: HostedLocation = {
        latitude: location.latitude,
        longitude: location.longitude,
        sportType: currentSportType,
        address: location.address,
        venueName: location.venueName || "Custom Location", // Use venue name if available, otherwise "Custom Location"
        isCustomLocation: true,
        isPersistent: false, // Temporary location from picker
      };

      setHostedLocations((prev) => {
        // Check if this location already exists to avoid duplicates
        const isDuplicate = prev.some((existing) => {
          const distance = calculateDistance(
            existing.latitude,
            existing.longitude,
            newHostedLocation.latitude,
            newHostedLocation.longitude
          );
          return distance < 0.001;
        });

        if (isDuplicate) {
          return prev;
        }

        // Keep persistent locations and add new temporary one
        const persistentLocations = prev.filter((loc) => loc.isPersistent);
        return [...persistentLocations, newHostedLocation];
      });

      setEnableLocationPicker(false);
    },
    [gameFormRef, setHostedLocations, setEnableLocationPicker]
  );

  const handleRemoveCustomLocation = useCallback(
    (latitude: number, longitude: number) => {
      setHostedLocations((prev) => {
        return prev.filter((hostedLoc) => {
          const distance = calculateDistance(
            hostedLoc.latitude,
            hostedLoc.longitude,
            latitude,
            longitude
          );

          // If this location matches the one to remove
          if (distance < 0.001) {
            // Only remove if it's NOT persistent (i.e., it's temporary)
            return hostedLoc.isPersistent;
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
    [gameFormRef, setHostedLocations]
  );

  const toggleLocationPicker = useCallback(
    (currentEnableLocationPicker: boolean) => {
      // If we're turning OFF the location picker (canceling), clear temporary locations
      if (currentEnableLocationPicker) {
        // Keep only persistent locations when canceling
        setHostedLocations((prev) => {
          return prev.filter((loc) => loc.isPersistent);
        });

        // Clear the form location field
        if (gameFormRef.current) {
          gameFormRef.current.clearCustomLocation();
        }
      }
      // Toggle the location picker state
      setEnableLocationPicker(!currentEnableLocationPicker);
    },
    [gameFormRef, setHostedLocations, setEnableLocationPicker]
  );

  const handleClearCustomLocation = useCallback(() => {
    // Clear only temporary custom locations (not persistent ones)
    setHostedLocations((prev) => {
      return prev.filter((loc) => loc.isPersistent);
    });

    // Turn off location picker
    setEnableLocationPicker(false);
  }, [setHostedLocations, setEnableLocationPicker]);

  return {
    handleChooseLocation,
    handleRemoveCustomLocation,
    toggleLocationPicker,
    handleClearCustomLocation,
  };
};
