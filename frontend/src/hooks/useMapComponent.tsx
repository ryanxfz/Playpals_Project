import { useState, useEffect, useMemo } from "react";
import { useSportVenues } from "@/hooks/useGeocoding";

export interface MarkerData {
  id?: string;
  longitude: number;
  latitude: number;
  sport: string;
  label?: string;
  description?: string;
  isSelected?: boolean;
}

export const useMapComponent = (
  longitude: number,
  latitude: number,
  zoom: number,
  showSportVenues: boolean,
  radius?: number,
  userLocation?: {
    latitude: number;
    longitude: number;
  },
  hostedVenueLocations?: Array<{ // Add this parameter if needed
    latitude: number;
    longitude: number;
  }>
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

  // Calculate bounds based on radius when provided, otherwise use default offset
  const debouncedBounds = useMemo(() => {
    if (radius && (userLocation || locationLoaded)) {
      // Use provided userLocation or current user coordinates
      const targetLocation = userLocation || {
        latitude: userLatitude,
        longitude: userLongitude,
      };

      // Convert radius from kilometers to degrees (approximate)
      const latOffset = radius / 111; // 1 degree latitude ≈ 111 km
      const lngOffset =
        radius / (111 * Math.cos((targetLocation.latitude * Math.PI) / 180));

      return {
        north: Math.round((targetLocation.latitude + latOffset) * 1000) / 1000,
        south: Math.round((targetLocation.latitude - latOffset) * 1000) / 1000,
        east: Math.round((targetLocation.longitude + lngOffset) * 1000) / 1000,
        west: Math.round((targetLocation.longitude - lngOffset) * 1000) / 1000,
        latitude: targetLocation.latitude,
        longitude: targetLocation.longitude,
      };
    } else {
      // Default behavior with fixed offset
      const offset = 0.03;
      return {
        north: Math.round((viewState.latitude + offset) * 1000) / 1000,
        south: Math.round((viewState.latitude - offset) * 1000) / 1000,
        east: Math.round((viewState.longitude + offset) * 1000) / 1000,
        west: Math.round((viewState.longitude - offset) * 1000) / 1000,
        latitude: viewState.latitude,
        longitude: viewState.longitude,
      };
    }
  }, [
    viewState.latitude,
    viewState.longitude,
    radius,
    userLocation,
    userLatitude,
    userLongitude,
    locationLoaded,
  ]);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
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
    if (locationLoaded && showSportVenues) {
      if (radius || viewState.zoom >= 13) {
        fetchVenues(debouncedBounds);
      }
    }
  }, [
    debouncedBounds,
    viewState.zoom,
    locationLoaded,
    showSportVenues,
    fetchVenues,
    radius,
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
