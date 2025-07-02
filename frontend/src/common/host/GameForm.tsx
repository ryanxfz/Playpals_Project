import { forwardRef, useImperativeHandle } from "react";
import { Loader2, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGameForm } from "@/hooks/useGameForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import {
  TitleField,
  DescriptionField,
  SportField,
  MaxPlayersField,
  DateField,
  TimeField,
  LocationField,
} from "@/common/host/GameFormFields";

export interface GameFormRef {
  handleLocationFromMap: (location: {
    address: string;
    latitude: number;
    longitude: number;
  }) => void;
  getCurrentSportType: () => string;
  clearCustomLocation: () => void;
}

interface GameFormProps {
  enableLocationPicker?: boolean;
  onToggleLocationPicker?: () => void;
  onDeleteCustomLocation?: (latitude: number, longitude: number) => void;
  hasCustomLocation?: boolean;
}

const GameForm = forwardRef<GameFormRef, GameFormProps>(({ 
  enableLocationPicker = false, 
  onToggleLocationPicker ,
  onDeleteCustomLocation,
  hasCustomLocation = false,
}, ref) => {
  const {
    form,
    sportTypes,
    sportTypesLoading,
    createGameMutation,
    isGeocoding,
    isFormValid,
    handleLocationFromMap,
    handleLocationChange,
    onSubmit,
  } = useGameForm();

  type LocationType = {
    address: string;
    latitude: number;
    longitude: number;
  };

  const clearCustomLocation = () => {
    // Clear the location field in the form
    form.setValue("location", "");
    form.clearErrors("location");
    
    // Call the parent component's delete handler
    if (onDeleteCustomLocation) {
      const currentLocation = form.getValues("location") as LocationType | string;
      if (
        currentLocation &&
        typeof currentLocation === "object" &&
        "latitude" in currentLocation &&
        "longitude" in currentLocation
      ) {
        onDeleteCustomLocation(
          (currentLocation as LocationType).latitude,
          (currentLocation as LocationType).longitude
        );
      }
    }
  };

  useImperativeHandle(ref, () => ({
    handleLocationFromMap,
    getCurrentSportType: () => {
      const sportValue = form.getValues("sport");
      if (!sportValue) {
        return "General";
      }
      const selectedSport = sportTypes?.find(sport => sport._id === sportValue);
      return selectedSport?.sportName || "General";
    },
    clearCustomLocation,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Host a Game</CardTitle>
        <CardDescription>
          Fill in the details to organize your sport activity
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <TitleField control={form.control} />

            <DescriptionField control={form.control} />

            <div className="grid grid-cols-2 gap-4">
              <SportField
                control={form.control}
                sportTypes={sportTypes}
                sportTypesLoading={sportTypesLoading}
              />
              <MaxPlayersField control={form.control} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <DateField control={form.control} />
              <TimeField control={form.control} />
            </div>

            <div className="space-y-2">
              <LocationField
                control={form.control}
                isGeocoding={isGeocoding}
                onLocationChange={handleLocationChange}
              />
              
              {/* Location Action Buttons */}
              <div className="space-y-2">
                {/* Pick Location Button */}
                {onToggleLocationPicker && (
                  <Button
                    type="button"
                    variant={enableLocationPicker ? "default" : "outline"}
                    size="sm"
                    onClick={onToggleLocationPicker}
                    className="w-full flex items-center gap-2"
                  >
                    <MapPin className="w-4 h-4" />
                    {enableLocationPicker ? "Cancel Location Picker" : "Pick Location from Map"}
                  </Button>
                )}
                
                {/* Delete Custom Location Button - only show if there's a custom location */}
                {hasCustomLocation && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={clearCustomLocation}
                    className="w-full flex items-center gap-2"
                  >
                    <div className="w-4 h-4" />
                    Remove Custom Location
                  </Button>
                )}
              </div>
            </div>


            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={!isFormValid || createGameMutation.isPending}
                className={cn(
                  "min-w-[120px]",
                  !isFormValid && "cursor-not-allowed opacity-50"
                )}
              >
                {createGameMutation.isPending ? (
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Creating...</span>
                  </div>
                ) : (
                  "Host Game"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
});

GameForm.displayName = "GameForm";
export default GameForm;