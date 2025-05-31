import Map from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";

interface MapComponentProps {
  width?: number;
  height?: number;
  longitude?: number;
  latitude?: number;
  zoom?: number;
  mapStyle?: string;
}

export default function MapComponent({
  width = 600,
  height = 400,
  longitude = -122.4,
  latitude = 37.8,
  zoom = 14,
  mapStyle = "mapbox://styles/mapbox/streets-v12",
}: MapComponentProps) {
  return (
    <Map
      mapboxAccessToken={import.meta.env.VITE_MAPBOX_ACCESS_TOKEN}
      initialViewState={{
        longitude,
        latitude,
        zoom,
      }}
      style={{ width, height }}
      mapStyle={mapStyle}
    />
  );
}
