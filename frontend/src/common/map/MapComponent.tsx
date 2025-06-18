import Map, { Marker, Popup } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { useMapComponent, type MarkerData } from "@/hooks/useMapComponent";
import { MapMarkers } from "@/common/map/MapMarkers";

interface MapComponentProps {
  width?: number | string;
  height?: number | string;
  longitude?: number;
  latitude?: number;
  zoom?: number;
  mapStyle?: string;
  markers?: MarkerData[];
  showSportVenues?: boolean;
  onMarkerClick?: (location: {
    address: string;
    latitude: number;
    longitude: number;
  }) => void;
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
  onMarkerClick,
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
  } = useMapComponent(longitude, latitude, zoom, showSportVenues);

  const handleMarkerClick = (marker: MarkerData) => {
    setSelectedMarker(marker);
    if (onMarkerClick) {
      onMarkerClick({
        address: marker.label || marker.description || "Selected Location",
        latitude: marker.latitude,
        longitude: marker.longitude,
      });
    }
  };

  return (
    <div className="w-full h-full overflow-hidden rounded-lg border shadow-md">
      <Map
        mapboxAccessToken={import.meta.env.VITE_MAPBOX_ACCESS_TOKEN}
        {...viewState}
        onMove={(evt) => setViewState(evt.viewState)}
        style={{ width, height }}
        mapStyle={mapStyle}
      >
        <MapMarkers
          markers={markers}
          venues={venues || []}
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
            <div
              className="w-3 h-3 bg-primary rounded-full border-2 border-white animate-pulse cursor-pointer shadow-lg"
              title="Your Location"
            />
          </Marker>
        )}

        {/* User location popup */}
        {showUserPopup && (
          <Popup
            longitude={userLongitude}
            latitude={userLatitude}
            closeOnClick={false}
            onClose={() => setShowUserPopup(false)}
          >
            <div className="p-2">
              <h3 className="font-semibold text-sm">You are here!</h3>
            </div>
          </Popup>
        )}

        {/* Marker info popup */}
        {selectedMarker && (
          <Popup
            longitude={selectedMarker.longitude}
            latitude={selectedMarker.latitude}
            closeOnClick={false}
            onClose={() => setSelectedMarker(null)}
          >
            <div className="p-2 max-w-xs">
              <h3 className="font-semibold text-sm mb-1">
                {selectedMarker.label || "Location"}
              </h3>
              {selectedMarker.description && (
                <p className="text-xs text-gray-600">
                  {selectedMarker.description}
                </p>
              )}
            </div>
          </Popup>
        )}
      </Map>
    </div>
  );
}
