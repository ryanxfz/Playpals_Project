import { useState, useEffect, useMemo } from "react";
import { useSportVenues } from "@/hooks/useGeocoding";

export interface MarkerData {
  longitude: number;
  latitude: number;
  sport: string;
  label?: string;
  description?: string;
}

export const useMapComponent = (
  longitude: number,
  latitude: number,
  zoom: number,
  showSportVenues: boolean
) => {
  const [viewState, setViewState] = useState({
    longitude,
    latitude,
    zoom,
  });
  const [userLongitude, setUserLongitude] = useState(longitude);
  const [userLatitude, setUserLatitude] = useState(latitude);
  const [selectedMarker, setSelectedMarker] = useState<MarkerData | null>(null);
  const [showUserPopup, setShowUserPopup] = useState(false);
  const [locationLoaded, setLocationLoaded] = useState(false);

  const { venues, fetchVenues } = useSportVenues();

  const debouncedBounds = useMemo(() => {
    const offset = 0.03;
    return {
      north: Math.round((viewState.latitude + offset) * 1000) / 1000,
      south: Math.round((viewState.latitude - offset) * 1000) / 1000,
      east: Math.round((viewState.longitude + offset) * 1000) / 1000,
      west: Math.round((viewState.longitude - offset) * 1000) / 1000,
      latitude: viewState.latitude,
      longitude: viewState.longitude,
    };
  }, [viewState.latitude, viewState.longitude]);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        console.log("User location:", position.coords);
        const userLng = position.coords.longitude;
        const userLat = position.coords.latitude;

        setUserLongitude(userLng);
        setUserLatitude(userLat);
        setViewState({
          longitude: userLng,
          latitude: userLat,
          zoom,
        });
        setLocationLoaded(true);
      },
      (error) => {
        console.warn(
          "Unable to retrieve location. Using default coordinates.",
          error
        );
        setLocationLoaded(true);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 600000,
      }
    );
  }, [zoom]);

  useEffect(() => {
    if (locationLoaded && showSportVenues && viewState.zoom >= 13) {
      fetchVenues(debouncedBounds);
    }
  }, [
    debouncedBounds,
    viewState.zoom,
    locationLoaded,
    showSportVenues,
    fetchVenues,
  ]);

  return {
    viewState,
    setViewState,
    userLongitude,
    userLatitude,
    selectedMarker,
    setSelectedMarker,
    showUserPopup,
    setShowUserPopup,
    locationLoaded,
    venues,
  };
};
