import Map, { Marker, Popup } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { useMapComponent, type MarkerData } from "@/hooks/useMapComponent";
import { MapMarkers } from "@/common/map/MapMarkers";
import { MapPin, Navigation, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import "./MapComponent.css";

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

  const formatCoordinates = (lat: number, lng: number) => {
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  };

  const getDirections = (lat: number, lng: number) => {
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
      "_blank"
    );
  };

  const getTitleFontSize = (text: string) => {
    if (text.length > 30) return "text-sm";
    if (text.length > 20) return "text-base";
    return "text-lg";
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
          venues={venues || []}
          showSportVenues={showSportVenues}
          onMarkerClick={handleMarkerClick}
        />

        {/* Enhanced User location marker */}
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

        {/* Enhanced User location popup */}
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
            <Card className="min-w-[280px] border-0 shadow-xl py-0 gap-0">
              <CardHeader className="bg-primary/90 text-white p-3 rounded-t-lg gap-0">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <User className="w-4 h-4" />
                    Your Location
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowUserPopup(false)}
                    className="h-6 w-6 text-white hover:text-gray-200 hover:bg-white/20"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm">
                    {formatCoordinates(userLatitude, userLongitude)}
                  </span>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => getDirections(userLatitude, userLongitude)}
                  >
                    <Navigation className="w-4 h-4" />
                    Directions
                  </Button>
                </div>
              </CardContent>
            </Card>
          </Popup>
        )}

        {/* Enhanced Marker info popup */}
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
            <Card className="min-w-[300px] max-w-[350px] border-0 shadow-xl py-0 gap-0">
              <CardHeader className="bg-[var(--sport-card)]  text-white p-3 rounded-t-lg">
                <div className="flex items-center justify-between">
                  <CardTitle
                    className={`flex items-center gap-2 ${getTitleFontSize(
                      selectedMarker.label || "Location"
                    )} truncate min-w-0 flex-1`}
                  >
                    <MapPin className="w-4 h-4 flex-shrink-0" />
                    <span className="break-words">
                      {selectedMarker.label || "Location"}
                    </span>
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSelectedMarker(null)}
                    className="h-6 w-6 text-white hover:text-gray-200 hover:bg-white/20 flex-shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="p-4 space-y-3">
                {selectedMarker.description && (
                  <div className="text-sm text-muted-foreground leading-relaxed">
                    {selectedMarker.description}
                  </div>
                )}

                <div className="flex items-center gap-2 text-muted-foreground text-xs">
                  <MapPin className="w-3 h-3" />
                  <span className="font-mono">
                    {formatCoordinates(
                      selectedMarker.latitude,
                      selectedMarker.longitude
                    )}
                  </span>
                </div>

                {/* Sport type badge */}
                {selectedMarker.sport && (
                  <Badge variant="secondary" className="w-fit">
                    {selectedMarker.sport}
                  </Badge>
                )}

                {/* Action buttons */}
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() =>
                      getDirections(
                        selectedMarker.latitude,
                        selectedMarker.longitude
                      )
                    }
                  >
                    <Navigation className="w-4 h-4" />
                    Directions
                  </Button>
                </div>
              </CardContent>
            </Card>
          </Popup>
        )}
      </Map>
    </div>
  );
}
