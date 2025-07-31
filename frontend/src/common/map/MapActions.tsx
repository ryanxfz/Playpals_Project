import { LocateFixed, Plus, Minus, Satellite } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MapActionsProps {
  locationLoaded: boolean;
  onZoomToUserLocation: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleMapStyle: () => void;
}

export const MapActions = ({
  locationLoaded,
  onZoomToUserLocation,
  onZoomIn,
  onZoomOut,
  onToggleMapStyle,
}: MapActionsProps) => {
  return (
    <div className="absolute bottom-6 right-2 z-10 flex flex-col gap-2">
      {/* Zoom to user location button */}
      {locationLoaded && (
        <Button
          variant="outline"
          size="icon"
          onClick={onZoomToUserLocation}
          className="bg-white hover:bg-gray-50 border-gray-300 shadow-md"
        >
          <LocateFixed className="w-3 h-3 text-gray-600" />
        </Button>
      )}

      {/* Zoom controls */}
      {/* Zoom in button */}
      <Button
        variant="outline"
        size="icon"
        onClick={onZoomIn}
        className="bg-white hover:bg-gray-50 border-gray-300 shadow-md "
      >
        <Plus className="w-4 h-4 text-gray-600" />
      </Button>

      {/* Zoom out button */}
      <Button
        variant="outline"
        size="icon"
        onClick={onZoomOut}
        className="bg-white hover:bg-gray-50 border-gray-300 shadow-md"
      >
        <Minus className="w-4 h-4 text-gray-600" />
      </Button>
      {/* Toggle for Satellite view */}
      <Button
        variant={"outline"}
        size={"icon"}
        onClick={onToggleMapStyle}
        className={`shadow-md border-gray-300`}
      >
        <Satellite className="w-4 h-4 text-gray-600" />
      </Button>
    </div>
  );
};
