import Map, { Marker, Popup } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { useMapComponent, type MarkerData } from "@/hooks/useMapComponent";
import { MapMarkers } from "@/common/map/MapMarkers";
import { UserLocationPopupCard, MarkerPopupCard } from "@/common/map/PopupCard";
import "./MapComponent.css";
import { useEffect } from "react";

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
  hostedVenueLocations?: Array<{ latitude: number; longitude: number }>;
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
  hostedVenueLocations = [],
  onChooseLocation,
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
    userLocation
  );

  const checkIfVenueHasHostedEvent = (venueLat: number, venueLng: number) => {
    return hostedVenueLocations.some(location => {
      const distance = Math.sqrt(
        Math.pow(location.latitude - venueLat, 2) + 
        Math.pow(location.longitude - venueLng, 2)
      );
      return distance < 0.001; // Small tolerance for coordinate matching
    });
  };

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
  }, [markers]);

  const formatCoordinates = (lat: number, lng: number) => {
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  };

  const getDirections = (lat: number, lng: number) => {
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
      "_blank"
    );
  };

  const handleMarkerClick = (marker: MarkerData) => {
    setSelectedMarker(marker);
  };

  return (
    <div className="w-full h-full overflow-hidden rounded-lg border shadow-md relative">
      <Map
        mapboxAccessToken={import.meta.env.VITE_MAPBOX_ACCESS_TOKEN}
        {...viewState}
        onMove={(evt) => setViewState(evt.viewState)}
        style={{ width, height }}
        mapStyle={mapStyle}
      >
        <MapMarkers
          markers={markers}
          venues={venuesWithHostedInfo}
          showSportVenues={showSportVenues}
          onMarkerClick={handleMarkerClick}
        />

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
            />
          </Popup>
        )}
      </Map>
    </div>
  );
}
