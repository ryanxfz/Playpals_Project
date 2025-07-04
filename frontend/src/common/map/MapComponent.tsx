import Map, { Marker, Popup } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { useMapComponent, type MarkerData } from "@/hooks/useMapComponent";
import { MapMarkers } from "@/common/map/MapMarkers";
import { UserLocationPopupCard, MarkerPopupCard } from "@/common/map/PopupCard";
import "./MapComponent.css";
import { useEffect, useState, useCallback } from "react";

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
  radius = 5,
  userLocation,
  onRemoveCustomLocation,
  hostedVenueLocations = [],
  onChooseLocation,
  enableLocationPicker = false,
  customHostedLocations = [],
  selectedSportType,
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
  } = useMapComponent(
    longitude,
    latitude,
    zoom,
    showSportVenues,
    radius,
    userLocation,
    selectedSportType
  );

  const checkIfVenueHasHostedEvent = useCallback((venueLat: number, venueLng: number) => {
    return hostedVenueLocations.some(location => {
      const distance = Math.sqrt(
        Math.pow(location.latitude - venueLat, 2) + 
        Math.pow(location.longitude - venueLng, 2)
      );
      return distance < 0.001; // Small tolerance for coordinate matching
    });
  }, [hostedVenueLocations]);

  const isRemovableCustomLocation = useCallback((latitude: number, longitude: number) => {
    // Check if this location is NOT from hosted venue locations (persistent)
    const isPersistent = hostedVenueLocations.some(hostedLoc => {
      const distance = Math.sqrt(
        Math.pow(hostedLoc.latitude - latitude, 2) + 
        Math.pow(hostedLoc.longitude - longitude, 2)
      );
      return distance < 0.001;
    });
    return !isPersistent; // Removable if not persistent
  }, [hostedVenueLocations]);

  // Update venues with hosted event information
  const venuesWithHostedInfo = venues?.map(venue => ({
    ...venue,
    hasHostedEvent: checkIfVenueHasHostedEvent(venue.latitude, venue.longitude)
  })) || [];

  useEffect(() => {
    const selectedMarkerFromProps = markers.find(marker => marker.isSelected);
      if (selectedMarkerFromProps) {
        setSelectedMarker(selectedMarkerFromProps);
        
        // Center the map on the selected marker
        setViewState(prevState => ({
          ...prevState,
          longitude: selectedMarkerFromProps.longitude,
          latitude: selectedMarkerFromProps.latitude,
          zoom: prevState.zoom || 15 // Keep current zoom or set to 15 if undefined
        }));
      }
  }, [markers, setSelectedMarker, setViewState]);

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
    setSelectedMarker({
      ...marker,
      isRemovable: marker.label === "Custom Hosted Location" 
        ? isRemovableCustomLocation(marker.latitude, marker.longitude)
        : false
    });
  }, [setSelectedMarker, isRemovableCustomLocation]);

  const [pendingLocation, setPendingLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const handleMapClick = useCallback(async (event: { lngLat: { lat: number; lng: number } }) => {
    if (!enableLocationPicker || !onChooseLocation) return;
    
    const { lngLat } = event;
    const lat = lngLat.lat;
    const lng = lngLat.lng;
    
    // Set pending location immediately for visual feedback
    setPendingLocation({ latitude: lat, longitude: lng });
    
    try {
      // Reverse geocode to get address
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${import.meta.env.VITE_MAPBOX_ACCESS_TOKEN}`
      );
      const data = await response.json();
      
      let address = "Custom Location";
      if (data.features && data.features.length > 0) {
        address = data.features[0].place_name || "Custom Location";
      }
      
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
  }, [enableLocationPicker, onChooseLocation]);

  return (
    <div className="w-full h-full overflow-hidden rounded-lg border shadow-md relative">
      {enableLocationPicker && (
        <div className="absolute top-4 left-4 z-10 bg-white/90 px-3 py-2 rounded-lg shadow-md text-sm">
          Click on the map to set a custom location
        </div>
      )}
      <Map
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
          onMarkerClick={handleMarkerClick}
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
            />
          </Popup>
        )}
      </Map>
    </div>
  );
}