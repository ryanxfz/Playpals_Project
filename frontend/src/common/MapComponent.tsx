import Map, { Marker, Popup } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import sportIcons from "../constants/sportIcons";

import { useEffect, useState } from "react";
import { useSportVenues } from "@/hooks/useGeocoding";

//TODO: marker clustering

interface MarkerData {
  longitude: number;
  latitude: number;
  sport: string;
  label?: string;
  description?: string;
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
}

export default function MapComponent({
  width = "100%",
  height = "100%",
  //default longitude and latitude: luisenplatz awok
  longitude = 8.6512,
  latitude = 49.8728,
  zoom = 13,
  mapStyle = "mapbox://styles/mapbox/streets-v12",
  markers = [],
  showSportVenues = false,
  radius = 5,
  userLocation,
}: MapComponentProps) {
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

  // const debouncedBounds = useMemo(() => {
  //   const offset = 0.03;
  //   return {
  //     north: Math.round((viewState.latitude + offset) * 1000) / 1000,
  //     south: Math.round((viewState.latitude - offset) * 1000) / 1000,
  //     east: Math.round((viewState.longitude + offset) * 1000) / 1000,
  //     west: Math.round((viewState.longitude - offset) * 1000) / 1000,
  //     latitude: viewState.latitude,
  //     longitude: viewState.longitude,
  //   };
  // }, [viewState.latitude, viewState.longitude]);

  useEffect(() => {
    //get user location
    navigator.geolocation.getCurrentPosition(
      (position) => {
        console.log("User location:", position.coords);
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
        maximumAge: 600000, // 10 minutes
      }
    );
  }, [zoom]);

  useEffect(() => {
    if (locationLoaded && showSportVenues && userLocation) {
      const bounds = {
        north: userLocation.latitude + radius / 111,
        south: userLocation.latitude - radius / 111,
        east:
          userLocation.longitude +
          radius / (111 * Math.cos(userLocation.latitude)),
        west:
          userLocation.longitude -
          radius / (111 * Math.cos(userLocation.latitude)),
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
      };
      fetchVenues(bounds);
    }
  }, [locationLoaded, showSportVenues, userLocation, radius, fetchVenues]);

  return (
    <div className="w-full h-full overflow-hidden rounded-lg border shadow-md">
      <Map
        mapboxAccessToken={import.meta.env.VITE_MAPBOX_ACCESS_TOKEN}
        {...viewState}
        onMove={(evt) => setViewState(evt.viewState)}
        style={{ width, height }}
        mapStyle={mapStyle}
      >
        {/*markers for activity*/}
        {!showSportVenues &&
          markers.map((marker, index) => (
            <Marker
              key={index}
              longitude={marker.longitude}
              latitude={marker.latitude}
              onClick={() => setSelectedMarker(marker)}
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

        {/*Sport venues markers*/}
        {showSportVenues &&
          venues.map((venue, index) => (
            <Marker
              key={`venue-${index}`}
              longitude={venue.longitude}
              latitude={venue.latitude}
              onClick={() => setSelectedMarker(venue)}
            >
              <div
                className={`
                  w-5 h-5 rounded-full border shadow-sm cursor-pointer opacity-80 bg-center bg-no-repeat
                  ${
                    venue.source === "mapbox"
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

        {/* User location marker */}
        {locationLoaded && (
          <Marker
            longitude={userLongitude}
            latitude={userLatitude}
            onClick={() => setShowUserPopup(true)}
          >
            <div
              className="w-3 h-3 bg-primary rounded-full border-2 border-white animate-blink cursor-pointer"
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
                {selectedMarker.label}
              </h3>
              <p className="text-xs text-gray-600">
                {selectedMarker.description}
              </p>
            </div>
          </Popup>
        )}
      </Map>
    </div>
  );
}
