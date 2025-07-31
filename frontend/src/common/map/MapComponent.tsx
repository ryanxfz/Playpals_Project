import Map, { Marker, Popup } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { useMapComponent, type MarkerData } from "@/hooks/useMapComponent";
import { MapMarkers } from "@/common/map/MapMarkers";
import { UserLocationPopupCard, MarkerPopupCard } from "@/common/map/PopupCard";
import { MapActions } from "@/common/map/MapActions";
import "./MapComponent.css";
import { useEffect, useCallback, useState } from "react";
import type { HostedLocation } from "@/hooks/useActivityLocations";

interface VenueData {
  longitude: number;
  latitude: number;
  sport: string;
  label?: string;
  source?: string;
  hasHostedEvent?: boolean;
  isCustomLocation?: boolean;
}

interface MapComponentProps {
  width?: number | string;
  height?: number | string;
  longitude?: number;
  latitude?: number;
  zoom?: number;
  mapStyle?: string;
  markers?: MarkerData[];
  showSportVenues?: boolean;
  radius?: number;
  userLocation?: {
    latitude: number;
    longitude: number;
  };
  onChooseLocation?: (location: {
    address: string;
    latitude: number;
    longitude: number;
    venueName?: string;
    sportType?: string;
  }) => void;
  onRemoveCustomLocation?: (latitude: number, longitude: number) => void;
  enableLocationPicker?: boolean;
  selectedSportType?: string;
  hostedLocations?: HostedLocation[];
  onRadiusChange?: (radius: number) => void;
  onVenuesLoadingChange?: (loading: boolean) => void;
}

export default function MapComponent({
  width = "100%",
  height = "100%",
  longitude = 8.6512,
  latitude = 49.8728,
  zoom = 13,
  mapStyle = "mapbox://styles/mapbox/streets-v12",
  markers = [],
  showSportVenues = false,
  radius = 2,
  userLocation,
  onRemoveCustomLocation,
  onChooseLocation,
  enableLocationPicker = false,
  hostedLocations = [],
  selectedSportType,
  onVenuesLoadingChange,
}: MapComponentProps) {
  const {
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
    venuesLoading,
    mapRef,
  } = useMapComponent(
    longitude,
    latitude,
    zoom,
    showSportVenues,
    radius,
    userLocation,
    selectedSportType,
    onChooseLocation,
    enableLocationPicker
  );

  const [currentMapStyle, setCurrentMapStyle] = useState(mapStyle);

  const toggleMapStyle = () => {
    const newStyle = currentMapStyle.includes("satellite")
      ? "mapbox://styles/mapbox/streets-v12"
      : "mapbox://styles/mapbox/satellite-v9";
    setCurrentMapStyle(newStyle);
  };

  const checkIfVenueHasHostedEvent = useCallback(
    (venueLat: number, venueLng: number) => {
      // Check in hosted locations
      return hostedLocations.some((location) => {
        if (!location.isPersistent) return false; // Only check persistent locations
        const distance = Math.sqrt(
          Math.pow(location.latitude - venueLat, 2) +
            Math.pow(location.longitude - venueLng, 2)
        );
        return distance < 0.001; // Small tolerance for coordinate matching
      });
    },
    [hostedLocations]
  );

  const isRemovableCustomLocation = useCallback(
    (latitude: number, longitude: number) => {
      // Check if this location is NOT persistent (from hosted games)
      const isPersistent = hostedLocations.some((hostedLoc) => {
        if (!hostedLoc.isPersistent) return false;
        const distance = Math.sqrt(
          Math.pow(hostedLoc.latitude - latitude, 2) +
            Math.pow(hostedLoc.longitude - longitude, 2)
        );
        return distance < 0.001;
      });
      return !isPersistent; // Removable if not persistent
    },
    [hostedLocations]
  );

  // Update venues with hosted event information
  const venuesWithHostedInfo =
    venues?.map((venue) => ({
      ...venue,
      hasHostedEvent: checkIfVenueHasHostedEvent(
        venue.latitude,
        venue.longitude
      ),
    })) || [];

  useEffect(() => {
    const selectedMarkerFromProps = markers.find((marker) => marker.isSelected);
    if (selectedMarkerFromProps) {
      setSelectedMarker(selectedMarkerFromProps);

      // Center the map on the selected marker
      setViewState((prevState) => ({
        ...prevState,
        longitude: selectedMarkerFromProps.longitude,
        latitude: selectedMarkerFromProps.latitude,
        zoom: prevState.zoom || 15, // Keep current zoom or set to 15 if undefined
      }));
    }
  }, [markers, setSelectedMarker, setViewState]);

  // Report venues loading state to parent
  useEffect(() => {
    if (onVenuesLoadingChange) {
      onVenuesLoadingChange(venuesLoading);
    }
  }, [venuesLoading, onVenuesLoadingChange]);

  const handleMarkerClickWithRemovable = useCallback(
    (marker: MarkerData | VenueData | HostedLocation) => {
      // Handle HostedLocation objects
      if ("isPersistent" in marker) {
        const hostedLocation = marker as HostedLocation;
        handleMarkerClick({
          longitude: hostedLocation.longitude,
          latitude: hostedLocation.latitude,
          sport: hostedLocation.sportType,
          label: hostedLocation.isCustomLocation
            ? "Custom Hosted Location"
            : hostedLocation.venueName || hostedLocation.address,
          isRemovable: !hostedLocation.isPersistent,
          hasHostedEvent: hostedLocation.isPersistent,
          isCustomLocation: hostedLocation.isCustomLocation,
        });
        return;
      }

      // Handle regular markers and venues
      handleMarkerClick({
        ...marker,
        isRemovable:
          marker.label === "Custom Hosted Location"
            ? isRemovableCustomLocation(marker.latitude, marker.longitude)
            : false,
        hasHostedEvent: marker.hasHostedEvent || false,
      });
    },
    [handleMarkerClick, isRemovableCustomLocation]
  );

  return (
    <div className="w-full h-full overflow-hidden rounded-lg border shadow-md relative">
      {enableLocationPicker && (
        <div className="absolute top-4 left-4 z-10 bg-white/90 px-3 py-2 rounded-lg shadow-md text-sm">
          Click on the map to set a custom location
        </div>
      )}

      {/* Map actions container */}
      <MapActions
        locationLoaded={locationLoaded}
        onZoomToUserLocation={zoomToUserLocation}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onToggleMapStyle={toggleMapStyle}
      />

      <Map
        ref={mapRef}
        mapboxAccessToken={import.meta.env.VITE_MAPBOX_ACCESS_TOKEN}
        {...viewState}
        onMove={(evt) => setViewState(evt.viewState)}
        onClick={handleMapClick}
        style={{ width, height }}
        mapStyle={currentMapStyle}
        cursor={enableLocationPicker ? "crosshair" : "grab"}
      >
        <MapMarkers
          markers={markers}
          venues={venuesWithHostedInfo}
          showSportVenues={showSportVenues}
          onMarkerClick={handleMarkerClickWithRemovable}
          hostedLocations={hostedLocations}
        />

        {/* Pending location marker */}
        {pendingLocation && (
          <Marker
            longitude={pendingLocation.longitude}
            latitude={pendingLocation.latitude}
          >
            <div className="w-6 h-6 bg-purple-500 rounded-full border-2 border-white shadow-lg animate-pulse" />
          </Marker>
        )}

        {/* User location marker */}
        {locationLoaded && (
          <Marker
            longitude={userLongitude}
            latitude={userLatitude}
            onClick={() => setShowUserPopup(true)}
          >
            <div className="relative">
              <div className="w-4 h-4 bg-primary rounded-full border-2 border-white shadow-lg cursor-pointer hover:scale-110 transition-transform" />
              <div className="absolute -top-1 -left-1 w-6 h-6 bg-primary rounded-full opacity-25 animate-ping" />
            </div>
          </Marker>
        )}

        {/* User location popup */}
        {showUserPopup && (
          <Popup
            longitude={userLongitude}
            latitude={userLatitude}
            closeOnClick={false}
            onClose={() => setShowUserPopup(false)}
            anchor="bottom"
            offset={10}
            className="custom-popup"
          >
            <UserLocationPopupCard
              onClose={() => setShowUserPopup(false)}
              latitude={userLatitude}
              longitude={userLongitude}
              formatCoordinates={formatCoordinates}
            />
          </Popup>
        )}

        {/* Marker info popup */}
        {selectedMarker && (
          <Popup
            longitude={selectedMarker.longitude}
            latitude={selectedMarker.latitude}
            closeOnClick={false}
            onClose={() => setSelectedMarker(null)}
            anchor="bottom"
            offset={10}
            className="custom-popup"
          >
            <MarkerPopupCard
              onClose={() => setSelectedMarker(null)}
              label={selectedMarker.label}
              sport={selectedMarker.sport}
              latitude={selectedMarker.latitude}
              longitude={selectedMarker.longitude}
              formatCoordinates={formatCoordinates}
              onGetDirections={getDirections}
              onChooseLocation={onChooseLocation}
              onRemoveCustomLocation={
                selectedMarker.isRemovable ? onRemoveCustomLocation : undefined
              }
              hasHostedEvent={selectedMarker.hasHostedEvent}
              isCustomLocation={
                selectedMarker.label === "Custom Hosted Location"
              }
            />
          </Popup>
        )}
      </Map>
    </div>
  );
}
