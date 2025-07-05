import { Marker } from "react-map-gl/mapbox";
import sportIcons from "@/constants/sportIcons";
import type { HostedLocation } from "@/hooks/useActivityLocations";

interface MarkerData {
  longitude: number;
  latitude: number;
  sport: string;
  label?: string;
  description?: string;
}

interface VenueData {
  longitude: number;
  latitude: number;
  sport: string;
  label?: string;
  description?: string;
  source?: string;
  hasHostedEvent?: boolean;
}

interface MapMarkersProps {
  markers: MarkerData[];
  venues: VenueData[];
  showSportVenues: boolean;
  onMarkerClick: (marker: MarkerData | VenueData | HostedLocation) => void;
  hostedLocations?: HostedLocation[];
}

export const MapMarkers = ({
  markers,
  venues,
  showSportVenues,
  onMarkerClick,
  hostedLocations = [],
}: MapMarkersProps) => {
  // Helper function to check if a location is close to any hosted location
  const isNearHostedLocation = (lat: number, lng: number): boolean => {
    return hostedLocations.some((hostedLoc) => {
      const distance = Math.sqrt(
        Math.pow(hostedLoc.latitude - lat, 2) +
          Math.pow(hostedLoc.longitude - lng, 2)
      );
      return distance < 0.001;
    });
  };

  return (
    <>
      {/* Main markers (red border) */}
      {markers.map((marker, index) => (
        <Marker
          key={`marker-${marker.latitude}-${marker.longitude}-${index}`}
          longitude={marker.longitude}
          latitude={marker.latitude}
          onClick={() => onMarkerClick(marker)}
        >
          <div
            className="w-6 h-6 bg-white rounded-full border-2 border-red-500 shadow-sm cursor-pointer bg-center bg-no-repeat"
            style={{
              backgroundImage: `url(${sportIcons[marker.sport] || ""})`,
              backgroundSize: "80%",
            }}
            title={marker.label || ""}
          />
        </Marker>
      ))}

      {/* Hosted location markers */}
      {hostedLocations.map((location, index) => (
        <Marker
          key={`hosted-${location.latitude}-${location.longitude}-${index}`}
          longitude={location.longitude}
          latitude={location.latitude}
          onClick={() => onMarkerClick(location)}
        >
          <div
            className={`
              rounded-full shadow-sm cursor-pointer bg-center bg-no-repeat
              ${
                location.isPersistent
                  ? location.isCustomLocation
                    ? "w-5 h-5 bg-purple-200 border-2 border-primary" // Persistent custom hosted
                    : "w-5 h-5 bg-purple-200 border-2 border-primary" // Persistent venue hosted
                  : "w-6 h-6 bg-purple-200 border-2 border-purple-500" // Temporary location
              }
            `}
            style={{
              backgroundImage: `url(${
                sportIcons[location.sportType] || sportIcons["General"]
              })`,
              backgroundSize: location.isPersistent ? "70%" : "80%",
            }}
            title={
              location.isPersistent
                ? location.isCustomLocation
                  ? `Hosted ${location.sportType} Location`
                  : "Hosted Venue"
                : `Custom ${location.sportType} Location`
            }
          />
        </Marker>
      ))}

      {/* Sport venues markers - filter out duplicates with hosted locations */}
      {showSportVenues &&
        venues
          .filter(
            (venue) => !isNearHostedLocation(venue.latitude, venue.longitude)
          )
          .map((venue, index) => (
            <Marker
              key={`venue-${venue.latitude}-${venue.longitude}-${venue.sport}-${index}`}
              longitude={venue.longitude}
              latitude={venue.latitude}
              onClick={() => onMarkerClick(venue)}
            >
              <div
                className="w-5 h-5 bg-purple-200 rounded-full border shadow-sm cursor-pointer opacity-80 bg-center bg-no-repeat"
                style={{
                  backgroundImage: `url(${sportIcons[venue.sport] || ""})`,
                  backgroundSize: "70%",
                }}
                title={venue.label || "Sport Venue"}
              />
            </Marker>
          ))}
    </>
  );
};
