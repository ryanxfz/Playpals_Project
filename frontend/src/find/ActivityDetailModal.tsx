import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  User,
  X,
  Navigation,
} from "lucide-react";
import { useGeocoding } from "@/hooks/useGeocoding";
import { useEffect, useState } from "react";
import type { IActivity } from "@/services/activity.service";
import type { IVenue } from "@/services/venue.service";
import type { ISportType } from "@/services/sporttype.service";
import { Button } from "@/components/ui/button";

interface ActivityVenue extends IActivity {
  venueDetails?: IVenue;
  sportTypeDetails?: ISportType;
  playerCount?: number;
}

interface ActivityDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  activity: ActivityVenue | null;
  onJoin?: () => void;
}

export default function ActivityDetailModal({
  isOpen,
  onClose,
  activity,
}: ActivityDetailModalProps) {
  const { reverseGeocode, isGeocoding } = useGeocoding();
  const [fullAddress, setFullAddress] = useState<string>("");

  useEffect(() => {
    if (activity?.venueDetails?.location && isOpen) {
      const getAddress = async () => {
        try {
          const lat = activity.venueDetails?.location.latitude;
          const lng = activity.venueDetails?.location.longitude;

          if (lat && lng) {
            const result = await reverseGeocode(lat, lng);
            if (result) {
              setFullAddress(
                result.full_address ||
                  result.display_name ||
                  "Address not found"
              );
            } else {
              setFullAddress("Address not available");
            }
          } else {
            setFullAddress("Coordinates not available");
          }
        } catch (error) {
          console.error("Error getting address:", error);
          setFullAddress("Address not available");
        }
      };

      getAddress();
    }
  }, [activity, isOpen, reverseGeocode]);

  const handleGetDirections = () => {
    if (activity?.venueDetails?.location) {
      const lat = activity.venueDetails.location.latitude;
      const lng = activity.venueDetails.location.longitude;

      const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
      window.open(googleMapsUrl, "_blank");
    }
  };

  if (!activity) return null;

  const getSportColor = (sport: string) => {
    const colors: Record<string, string> = {
      Soccer: "bg-[var(--soccer)] text-white",
      Tennis: "bg-[var(--tennis)] text-white",
      Basketball: "bg-[var(--basketball)] text-white",
      "Table tennis": "bg-green-500 text-white",
      Running: "bg-blue-500 text-white",
      Badminton: "bg-gray-500 text-white",
    };
    return colors[sport] || "bg-gray-500 text-white";
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      upcoming: "bg-blue-500 text-white",
      completed: "bg-gray-500 text-white",
      cancelled: "bg-red-500 text-white",
    };
    return colors[status] || "bg-gray-500 text-white";
  };

  const formattedDate = activity.date
    ? new Date(activity.date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  const formattedTime = activity.date
    ? new Date(activity.date).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-sm opacity-70  transition-opacity hover:opacity-100 disabled:pointer-events-none z-10 cursor-pointer"
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </button>

        <DialogHeader>
          <div className="flex items-start justify-between w-full pr-8">
            <div className="flex-1">
              <DialogTitle className="text-xl font-bold mb-2">
                {activity.title}
              </DialogTitle>
              <DialogDescription className="text-sm text-gray-600">
                {activity.description}
              </DialogDescription>
            </div>
            <div className="flex gap-2 ml-4 mt-1">
              <Badge
                variant="secondary"
                className={`${getSportColor(
                  activity.sportTypeDetails?.sportName || ""
                )}`}
              >
                {activity.sportTypeDetails?.sportName}
              </Badge>
              <Badge
                variant="secondary"
                className={`${getStatusColor(activity.status || "")}`}
              >
                {activity.status}
              </Badge>
            </div>
          </div>
        </DialogHeader>

        <Separator />

        <div className="space-y-6">
          {/* Date & Time Section */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg">When</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="font-medium">{formattedDate}</p>
                  <p className="text-sm text-gray-600">Date</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-green-500" />
                <div>
                  <p className="font-medium">{formattedTime}</p>
                  <p className="text-sm text-gray-600">Time</p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Location Section */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg">Where</h3>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-red-500 mt-1" />
              <div className="flex-1">
                <p className="font-medium">
                  {activity.venueDetails?.name || "Venue not specified"}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {isGeocoding ? "Loading address..." : fullAddress}
                </p>
                {activity.venueDetails?.location && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3 flex items-center gap-2 hover:bg-blue-50"
                    onClick={handleGetDirections}
                  >
                    <Navigation className="w-4 h-4" />
                    Get Directions
                  </Button>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Players & Host Section */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg">Players & Host</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-purple-500" />
                <div>
                  <p className="font-medium">
                    {activity.playerCount || 0} / {activity.maxPlayers || 0}
                  </p>
                  <p className="text-sm text-gray-600">Players joined</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-orange-500" />
                <div>
                  <p className="font-medium">
                    {activity.hostId?.name || "Host not specified"}
                  </p>
                  <p className="text-sm text-gray-600">Host</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
