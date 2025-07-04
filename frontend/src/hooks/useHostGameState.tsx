import { useState, useEffect, useCallback } from "react";

interface LocationState {
  latitude: number;
  longitude: number;
}

interface CustomHostedLocation extends LocationState {
  sportType: string;
  address: string;
}

export const useHostGameState = () => {
  const [radius, setRadius] = useState(2);
  const [selectedSportType, setSelectedSportType] = useState<string>("");
  const [userLocation, setUserLocation] = useState<LocationState | undefined>(
    undefined
  );
  const [hostedVenueLocations, setHostedVenueLocations] = useState<
    LocationState[]
  >([]);
  const [customHostedLocations, setCustomHostedLocations] = useState<
    CustomHostedLocation[]
  >([]);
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
    hostedVenueLocations,
    customHostedLocations,
    enableLocationPicker,
    // State setters
    setRadius,
    setSelectedSportType,
    setUserLocation,
    setHostedVenueLocations,
    setCustomHostedLocations,
    setEnableLocationPicker,
    setVenuesLoading,
    // Handlers
    handleSportChange,
    // Loading state
    venuesLoading,
  };
};
