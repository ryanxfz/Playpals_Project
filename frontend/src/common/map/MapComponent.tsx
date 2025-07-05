import Map, { Marker, Popup } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { useMapComponent, type MarkerData } from "@/hooks/useMapComponent";
import { MapMarkers } from "@/common/map/MapMarkers";
import { UserLocationPopupCard, MarkerPopupCard } from "@/common/map/PopupCard";
import { MapActions } from "@/common/map/MapActions";
import "./MapComponent.css";
import { useEffect, useCallback } from "react";

interface VenueData {
  longitude: number;
  latitude: number;
  sport: string;
  label?: string;
  description?: string;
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
  }) => void;
  onRemoveCustomLocation?: (latitude: number, longitude: number) => void;
  hostedVenueLocations?: Array<{ latitude: number; longitude: number }>;
  enableLocationPicker?: boolean;
  selectedSportType?: string;
  customHostedLocations?: Array<{
    latitude: number;
    longitude: number;
    sportType: string;
    address: string;
  }>;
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
  hostedVenueLocations = [],
  onChooseLocation,
  enableLocationPicker = false,
  customHostedLocations = [],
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

  const checkIfVenueHasHostedEvent = useCallback(
    (venueLat: number, venueLng: number) => {
      // Check in regular hosted venues
      const isInHostedVenues = hostedVenueLocations.some((location) => {
        const distance = Math.sqrt(
          Math.pow(location.latitude - venueLat, 2) +
            Math.pow(location.longitude - venueLng, 2)
        );
        return distance < 0.001; // Small tolerance for coordinate matching
      });

      // Check in custom hosted locations
      const isInCustomHostedVenues = customHostedLocations.some((location) => {
        const distance = Math.sqrt(
          Math.pow(location.latitude - venueLat, 2) +
            Math.pow(location.longitude - venueLng, 2)
        );
        return distance < 0.001; // Small tolerance for coordinate matching
      });

      const hasHostedEvent = isInHostedVenues || isInCustomHostedVenues;

      return hasHostedEvent;
    },
    [hostedVenueLocations, customHostedLocations]
  );

  const isRemovableCustomLocation = useCallback(
    (latitude: number, longitude: number) => {
      // Check if this location is NOT from hosted venue locations (persistent)
      const isPersistent = hostedVenueLocations.some((hostedLoc) => {
        const distance = Math.sqrt(
          Math.pow(hostedLoc.latitude - latitude, 2) +
            Math.pow(hostedLoc.longitude - longitude, 2)
        );
        return distance < 0.001;
      });
      return !isPersistent; // Removable if not persistent
    },
    [hostedVenueLocations]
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
    (marker: MarkerData | VenueData) => {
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
      />

      <Map
        ref={mapRef}
        mapboxAccessToken={import.meta.env.VITE_MAPBOX_ACCESS_TOKEN}
        {...viewState}
        onMove={(evt) => setViewState(evt.viewState)}
        onClick={handleMapClick}
        style={{ width, height }}
        mapStyle={mapStyle}
        cursor={enableLocationPicker ? "crosshair" : "grab"}
      >
        <MapMarkers
          markers={markers}
          venues={venuesWithHostedInfo}
          showSportVenues={showSportVenues}
          onMarkerClick={handleMarkerClickWithRemovable}
          customHostedLocations={customHostedLocations}
          hostedVenueLocations={hostedVenueLocations}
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
              description={selectedMarker.description}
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
