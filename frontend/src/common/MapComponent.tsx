import Map, { Marker, Popup } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import sportIcons from "../constants/sportIcons";

import { useEffect, useState } from "react";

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

  return (
    <div className="w-full h-full overflow-hidden rounded-lg border shadow-md">
      <Map
        mapboxAccessToken={import.meta.env.VITE_MAPBOX_ACCESS_TOKEN}
        {...viewState}
        onMove={(evt) => setViewState(evt.viewState)}
        style={{ width, height }}
        mapStyle={mapStyle}
      >
        {markers.map((marker, index) => (
          <Marker
            key={index}
            longitude={marker.longitude}
            latitude={marker.latitude}
            onClick={() => setSelectedMarker(marker)}
          >
            <div
              style={{
                backgroundImage: `url(${sportIcons[marker.sport] || ""})`,
                backgroundColor: "white",
                backgroundSize: "80%",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                width: "25px",
                height: "25px",
                borderRadius: "50%",
                border: "1.5px solid red",
                boxShadow: "0 0 2px rgba(0, 0, 0, 0.5)",
                cursor: "pointer",
              }}
              title={marker.label || ""}
            />
          </Marker>
        ))}

        {/*marker for user location*/}
        {locationLoaded && (
          <Marker
            longitude={userLongitude}
            latitude={userLatitude}
            onClick={() => setShowUserPopup(true)}
          >
            <style>
            {`
              @keyframes blink {
                0% {
                  border-color: white;
                }
                50% {
                  border-color: red;
                }
                100% {
                  border-color: white;
                }
              }
            `}
            </style>
            <div
              style={{
                backgroundColor: "blue",
                borderRadius: "50%",
                width: "12px",
                height: "12px",
                border: "2px solid white",
                animation: "blink 1.5s infinite",
                cursor: "pointer",
              }}
              title="Your Location"
            />
          </Marker>
        )}

        {/*popup for user location*/}
        {showUserPopup && (
          <Popup
            longitude={userLongitude}
            latitude={userLatitude}
            closeOnClick={false}
            onClose={() => setShowUserPopup(false)}
          >
            <div>
              <h3>You are here!</h3>
            </div>
          </Popup>
        )}

        {/*popup info for marker*/}
        {selectedMarker && (
          <Popup
            longitude={selectedMarker.longitude}
            latitude={selectedMarker.latitude}
            closeOnClick={false}
            onClose={() => setSelectedMarker(null)}
          >
            <div>
              <h3>{selectedMarker.label}</h3>
              <p>{selectedMarker.description}</p>
            </div>
          </Popup>
        )}
      </Map>
    </div>
  );
}
