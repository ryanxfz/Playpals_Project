import { useState, useEffect, useCallback } from "react";

interface LocationState {
  latitude: number;
  longitude: number;
}

export const useHostGameState = () => {
  const [radius, setRadius] = useState(2);
  const [selectedSportType, setSelectedSportType] = useState<string>("");
  const [userLocation, setUserLocation] = useState<LocationState | undefined>(
    undefined
  );
  const [enableLocationPicker, setEnableLocationPicker] = useState(false);
  const [venuesLoading, setVenuesLoading] = useState(false);

  // Get user's location on mount
  useEffect(() => {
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
  }, []);

  const handleSportChange = useCallback((sportName: string) => {
    setSelectedSportType(sportName);
  }, []);

  return {
    // State
    radius,
    selectedSportType,
    userLocation,
    enableLocationPicker,
    venuesLoading,
    // State setters
    setRadius,
    setSelectedSportType,
    setUserLocation,
    setEnableLocationPicker,
    setVenuesLoading,
    // Handlers
    handleSportChange,
  };
};
