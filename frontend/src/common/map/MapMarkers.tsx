import { Marker } from "react-map-gl/mapbox";
import sportIcons from "@/constants/sportIcons";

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

interface CustomHostedLocation {
  latitude: number;
  longitude: number;
  sportType: string;
  address: string;
}

interface MapMarkersProps {
  markers: MarkerData[];
  venues: VenueData[];
  showSportVenues: boolean;
  onMarkerClick: (marker: MarkerData | VenueData) => void;
  customHostedLocations?: CustomHostedLocation[];
  hostedVenueLocations?: Array<{ latitude: number; longitude: number }>;
}

export const MapMarkers = ({
  markers,
  venues,
  showSportVenues,
  onMarkerClick,
  customHostedLocations = [],
}: MapMarkersProps) => {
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

      {/* Custom hosted location markers */}
      {customHostedLocations.map((location, index) => (
        <Marker
          key={`custom-hosted-${location.latitude}-${location.longitude}-${index}`}
          longitude={location.longitude}
          latitude={location.latitude}
          onClick={() => onMarkerClick({
            longitude: location.longitude,
            latitude: location.latitude,
            sport: location.sportType,
            label: "Custom Hosted Location",
            description: location.address,
          })}
        >
          <div
            className="w-6 h-6 bg-purple-200 rounded-full border-2 border-purple-500 shadow-sm cursor-pointer bg-center bg-no-repeat"
            style={{
              backgroundImage: `url(${sportIcons[location.sportType] || sportIcons["General"]})`,
              backgroundSize: "80%",
            }}
            title={`Custom ${location.sportType} Location`}
          />
        </Marker>
      ))}

      {/* Sport venues markers */}
      {showSportVenues &&
        venues.map((venue, index) => (
          <Marker
            key={`venue-${venue.latitude}-${venue.longitude}-${venue.sport}-${index}`}
            longitude={venue.longitude}
            latitude={venue.latitude}
            onClick={() => onMarkerClick(venue)}
          >
            <div
              className={`
                w-5 h-5 rounded-full border shadow-sm cursor-pointer opacity-80 bg-center bg-no-repeat
                ${
                  venue.hasHostedEvent
                    ? "bg-purple-200 border-primary" // Purple for venues where you've hosted
                    : venue.source === "mapbox"
                    ? "bg-blue-200 border-blue-500"
                    : "bg-green-200 border-green-500"
                }
              `}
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