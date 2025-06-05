import Map, { Marker, Popup } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";

import { useEffect, useState } from "react";
import { MAPBOX_ACCESS_TOKEN } from "../utils/key";


interface MarkerData{
  longitude: number;
  latitude: number;
  color?: string;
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
  width = 600,
  height = 400,
  //default longitude and latitude: luisenplatz awok
  longitude = 8.6512,
  latitude = 49.8728,
  zoom = 13,
  mapStyle = "mapbox://styles/mapbox/streets-v12",
  markers = [],
}: MapComponentProps) {

  const [userLongitude, setUserLongitude] = useState(longitude);
  const [userLatitude, setUserLatitude] = useState(latitude);
  const [selectedMarker, setSelectedMarker] = useState<MarkerData | null>(null);
  const [showUserPopup, setShowUserPopup] = useState(false);

  useEffect(() => {
    //get user location
    navigator.geolocation.getCurrentPosition((position) => {
      console.log("User location:", position.coords);
      setUserLongitude(position.coords.longitude);
      setUserLatitude(position.coords.latitude);
    }, 
    () => {
      console.warn("Unable to retrieve location. Using default coordinates.");
    }
  );
  }, [])

  return (
    <Map
      mapboxAccessToken={import.meta.env.VITE_MAPBOX_ACCESS_TOKEN}
      initialViewState={{
        longitude: userLongitude,
        latitude: userLatitude,
        zoom,
      }}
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
              backgroundColor: marker.color || "red",
              borderRadius: "50%",
              width: "10px",
              height: "10px",
              cursor: "pointer",
            }}
            title={marker.label || ""}
          />
        </Marker>
      ))}

      {/*marker for user location*/}
      <Marker longitude={userLongitude} latitude={userLatitude}>
        <div
          style={{
            backgroundColor: "blue",
            borderRadius: "50%",
            width: "10px",
            height: "10px",
            cursor: "pointer",
          }}
          title="Your Location"
        />
      </Marker>

      {/*popup for user location*/}
      {showUserPopup && (
        <Popup
          longitude={userLongitude}
          latitude={userLatitude}
          closeOnClick={false}
          onClose={() => setShowUserPopup(false)}
        >
          <div>
            <h3>Your are here!</h3>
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
  );
}
