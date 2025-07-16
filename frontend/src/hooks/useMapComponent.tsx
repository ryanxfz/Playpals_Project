import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useSportVenues, useGeocoding } from "@/hooks/useGeocoding";
import type { MapRef } from "react-map-gl/mapbox";

export interface MarkerData {
  id?: string;
  longitude: number;
  latitude: number;
  sport: string;
  label?: string;
  isSelected?: boolean;
  isRemovable?: boolean;
  hasHostedEvent?: boolean;
  isCustomLocation?: boolean;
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
  selectedSportType?: string,
  onChooseLocation?: (location: {
    address: string;
    latitude: number;
    longitude: number;
    venueName?: string;
    sportType?: string;
  }) => void,
  enableLocationPicker?: boolean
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
  const [pendingLocation, setPendingLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const mapRef = useRef<MapRef>(null);
  const { venues, fetchVenues, loading: venuesLoading } = useSportVenues();
  const { reverseGeocode, isGeocoding } = useGeocoding();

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
        fetchVenues(debouncedBounds, selectedSportType);
      }
    }
  }, [
    debouncedBounds,
    viewState.zoom,
    locationLoaded,
    showSportVenues,
    radius,
    selectedSportType,
    fetchVenues,
  ]);

  // Map click handler for location picking
  const handleMapClick = useCallback(
    async (event: { lngLat: { lat: number; lng: number } }) => {
      if (!enableLocationPicker || !onChooseLocation) return;

      const { lngLat } = event;
      const lat = lngLat.lat;
      const lng = lngLat.lng;

      // Set pending location immediately for visual feedback
      setPendingLocation({ latitude: lat, longitude: lng });

      try {
        // Use the reverseGeocode function from useGeocoding hook
        const result = await reverseGeocode(lat, lng);

        const address = result?.display_name || "Custom Location";

        onChooseLocation({
          address,
          latitude: lat,
          longitude: lng,
        });

        // Clear pending location after successful selection
        setPendingLocation(null);
      } catch (error) {
        console.error("Error reverse geocoding:", error);
        // Still call onChooseLocation with basic info
        onChooseLocation({
          address: "Custom Location",
          latitude: lat,
          longitude: lng,
        });
        setPendingLocation(null);
      }
    },
    [enableLocationPicker, onChooseLocation, reverseGeocode]
  );

  // Utility functions
  const formatCoordinates = useCallback((lat: number, lng: number) => {
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  }, []);

  const getDirections = useCallback((lat: number, lng: number) => {
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
      "_blank"
    );
  }, []);

  const handleMarkerClick = useCallback((marker: MarkerData) => {
    setSelectedMarker(marker);
  }, []);

  const zoomToUserLocation = useCallback(() => {
    if (locationLoaded && mapRef.current) {
      mapRef.current.flyTo({
        center: [userLongitude, userLatitude],
        zoom: 15,
        duration: 1000,
        essential: true,
      });
    }
  }, [locationLoaded, userLongitude, userLatitude]);

  const zoomIn = useCallback(() => {
    if (mapRef.current) {
      const currentZoom = mapRef.current.getZoom();
      mapRef.current.zoomTo(currentZoom + 1, {
        duration: 300,
      });
    }
  }, []);

  const zoomOut = useCallback(() => {
    if (mapRef.current) {
      const currentZoom = mapRef.current.getZoom();
      mapRef.current.zoomTo(currentZoom - 1, {
        duration: 300,
      });
    }
  }, []);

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
    pendingLocation,
    handleMapClick,
    formatCoordinates,
    getDirections,
    handleMarkerClick,
    zoomToUserLocation,
    zoomIn,
    zoomOut,
    isGeocoding,
    venuesLoading,
    mapRef,
  };
};
