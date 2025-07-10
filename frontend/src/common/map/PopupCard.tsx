import { MapPin, Navigation, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { type ReactNode } from "react";
import { useGeocoding } from "@/hooks/useGeocoding";
import { useEffect, useState } from "react";

interface BasePopupCardProps {
  onClose: () => void;
  children: ReactNode;
  headerClassName?: string;
  title: string;
  icon?: ReactNode;
  minWidth?: string;
  maxWidth?: string;
}

export function BasePopupCard({
  onClose,
  children,
  headerClassName = "bg-primary/90",
  title,
  icon,
  minWidth = "280px",
  maxWidth,
}: BasePopupCardProps) {
  return (
    <Card
      className={`border-0 shadow-xl py-0 gap-0`}
      style={{
        minWidth,
        maxWidth: maxWidth || "400px",
        width: "fit-content",
      }}
    >
      <CardHeader
        className={`${headerClassName} text-white p-3 rounded-t-lg gap-0`}
      >
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            {icon}
            {title}
          </CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-6 w-6 text-white hover:text-gray-200 hover:bg-white/20 flex-shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-4 space-y-3">{children}</CardContent>
    </Card>
  );
}

interface UserLocationPopupCardProps {
  onClose: () => void;
  latitude: number;
  longitude: number;
  formatCoordinates: (lat: number, lng: number) => string;
}

export function UserLocationPopupCard({
  onClose,
  latitude,
  longitude,
}: UserLocationPopupCardProps) {
  const { reverseGeocode, isGeocoding } = useGeocoding();
  const [address, setAddress] = useState<string>("");

  useEffect(() => {
    const fetchAddress = async () => {
      try {
        const result = await reverseGeocode(latitude, longitude);
        setAddress(
          result?.full_address || result?.display_name || "Address not found"
        );
      } catch {
        setAddress("Address not available");
      }
    };

    fetchAddress();
  }, [latitude, longitude, reverseGeocode]);
  return (
    <BasePopupCard
      onClose={onClose}
      title="Your Location"
      icon={<User className="w-4 h-4" />}
      headerClassName="bg-primary/90"
      minWidth="280px"
    >
      <div className="flex items-center gap-2 text-muted-foreground">
        <MapPin className="w-4 h-4" />
        <span className="text-sm">
          {isGeocoding ? "Loading address..." : address}
        </span>
      </div>
    </BasePopupCard>
  );
}

interface MarkerPopupCardProps {
  onClose: () => void;
  label?: string;
  description?: string;
  sport?: string;
  latitude: number;
  longitude: number;
  formatCoordinates: (lat: number, lng: number) => string;
  onGetDirections: (lat: number, lng: number) => void;
  onChooseLocation?: (location: {
    address: string;
    latitude: number;
    longitude: number;
  }) => void;
  onRemoveCustomLocation?: (latitude: number, longitude: number) => void;
  hasHostedEvent?: boolean;
  isCustomLocation?: boolean;
}

export function MarkerPopupCard({
  onClose,
  label = "Location",
  description,
  sport,
  latitude,
  longitude,
  onGetDirections,
  onChooseLocation,
  onRemoveCustomLocation,
  hasHostedEvent = false,
  isCustomLocation = false,
}: MarkerPopupCardProps) {
  const { reverseGeocode, isGeocoding } = useGeocoding();
  const [address, setAddress] = useState<string>("");

  useEffect(() => {
    const fetchAddress = async () => {
      try {
        const result = await reverseGeocode(latitude, longitude);
        setAddress(
          result?.full_address || result?.display_name || "Address not found"
        );
      } catch {
        setAddress("Address not available");
      }
    };

    fetchAddress();
  }, [latitude, longitude, reverseGeocode]);

  const getTitleFontSize = (text: string) => {
    if (text.length > 20) return "text-sm";
    if (text.length > 10) return "text-base";
    return "text-lg";
  };

  const handleChooseLocation = () => {
    if (onChooseLocation) {
      onChooseLocation({
        address: label,
        latitude,
        longitude,
      });
    }
  };

  const handleRemoveLocation = () => {
    if (onRemoveCustomLocation) {
      onRemoveCustomLocation(latitude, longitude);
      onClose(); // Close the popup after removing
    }
  };

  return (
    <BasePopupCard
      onClose={onClose}
      title=""
      headerClassName="bg-primary/90"
      minWidth="300px"
      maxWidth="350px"
    >
      {/* Custom title with dynamic sizing */}
      <div className="absolute top-3 left-3 right-12">
        <div
          className={`flex items-center gap-2 ${getTitleFontSize(
            label
          )} text-white truncate min-w-0 flex-1`}
        >
          <MapPin className="w-4 h-4 flex-shrink-0" />
          <span title={label}>{label}</span>
        </div>
      </div>

      {description && (
        <div className="text-sm text-muted-foreground leading-relaxed">
          {description}
        </div>
      )}

      <div className="flex items-center gap-2 text-muted-foreground text-xs">
        <MapPin className="w-3 h-3" />
        <span className="font-mono">
          {isGeocoding ? "Loading address..." : address}
        </span>
      </div>

      {sport && (
        <Badge variant="secondary" className="w-fit">
          {sport}
        </Badge>
      )}

      <div className="flex gap-2 pt-2">
        {onChooseLocation && !hasHostedEvent && !isCustomLocation && (
          <Button
            variant="default"
            size="sm"
            className="flex-1"
            onClick={handleChooseLocation}
          >
            <MapPin className="w-4 h-4" />
            Choose
          </Button>
        )}

        {onRemoveCustomLocation && !hasHostedEvent && !isCustomLocation && (
          <Button
            variant="destructive"
            size="sm"
            className="flex-1"
            onClick={handleRemoveLocation}
          >
            <X className="w-4 h-4" />
            Remove
          </Button>
        )}

        <Button
          variant="outline"
          size="sm"
          className={hasHostedEvent || isCustomLocation ? "w-full" : "flex-1"}
          onClick={() => onGetDirections(latitude, longitude)}
        >
          <Navigation className="w-4 h-4" />
          Directions
        </Button>
      </div>
    </BasePopupCard>
  );
}
