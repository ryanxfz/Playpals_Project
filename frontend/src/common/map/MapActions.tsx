import { LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MapActionsProps {
  locationLoaded: boolean;
  onZoomToUserLocation: () => void;
}

export const MapActions = ({
  locationLoaded,
  onZoomToUserLocation,
}: MapActionsProps) => {
  return (
    <div className="absolute bottom-6 right-2 z-10 flex flex-col gap-2">
      {/* Zoom to user location button */}
      {locationLoaded && (
        <Button
          variant="outline"
          size="icon"
          onClick={onZoomToUserLocation}
          title="Zoom to my location"
          className="bg-white hover:bg-gray-50 border-gray-300 shadow-md"
        >
          <LocateFixed className="w-4 h-4 text-gray-600" />
        </Button>
      )}

      {/* Future actions can be added here */}
    </div>
  );
};
