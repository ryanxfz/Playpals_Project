import GameCard from "@/common/host/GameCard";
import GameForm from "@/common/host/GameForm";
import MapComponent from "@/common/map/MapComponent";
import { Card, CardContent } from "@/components/ui/card";
import { useRef, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useActivitiesByHost } from "@/hooks/useActivities";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { routes } from "@/constants";
import ProtectedPageWrapper from "@/components/ui/page-wrapper";
import RadiusSelector from "@/common/filter/RadiusSelector";
import { useGetAllSportTypes } from "@/hooks/useSportType";
import type { GameFormRef } from "@/common/host/GameForm";
import { MapPinCheck, MapPinX } from "lucide-react";
import { useHostGameState } from "@/hooks/useHostGameState";
import { useLocationHandlersWithHostedLocations } from "@/hooks/useLocationHandlers";
import {
  useHostedLocations,
  type HostedLocation,
} from "@/hooks/useActivityLocations";
import type { IActivity } from "@/services/activity.service";

const HostGameHeader = () => (
  <div className="mb-4">
    <h1 className="text-2xl font-bold mb-2">Host Game</h1>
    <p className="text-sm text-gray-600 mb-4">
      Organize your own sports activity and invite players to join. Fill in the
      details below to create a new game.
    </p>
  </div>
);

const EmptyHostedGamesMessage = () => (
  <div className="text-center p-8">
    <h3 className="text-lg font-medium text-gray-500">
      You have no upcoming hosted games
    </h3>
    <p className="text-sm text-gray-400 mt-2">
      Create a new game above to get started
    </p>
  </div>
);

const HostedGamesSection = ({
  upcomingGames,
  onViewAll,
}: {
  upcomingGames: IActivity[];
  onViewAll: () => void;
}) => (
  <div className="my-12">
    <div className="flex justify-between">
      <h2 className="text-2xl font-bold tracking-tight mb-6">
        Your Hosted Games
      </h2>
      <Button
        size="sm"
        variant="outline"
        onClick={onViewAll}
        className="text-xs h-7 px-2 py-0"
      >
        View All
      </Button>
    </div>
    {upcomingGames && upcomingGames.length > 0 ? (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {upcomingGames.slice(0, 3).map((game) => (
          <GameCard key={game._id} game={game} />
        ))}
      </div>
    ) : (
      <EmptyHostedGamesMessage />
    )}
  </div>
);

const MapControls = ({
  radius,
  enableLocationPicker,
  onRadiusChange,
  onToggleLocationPicker,
  venuesLoading,
}: {
  radius: number;
  enableLocationPicker: boolean;
  onRadiusChange: (value: number) => void;
  onToggleLocationPicker: () => void;
  venuesLoading?: boolean;
}) => (
  <div className="flex mb-4 items-center gap-2">
    <RadiusSelector
      value={radius}
      onValueChange={onRadiusChange}
      loading={venuesLoading}
    />
    <Button
      variant={enableLocationPicker ? "default" : "outline"}
      size={"default"}
      onClick={onToggleLocationPicker}
      className="flex items-center gap-2"
    >
      {enableLocationPicker ? (
        <MapPinX className="w-4 h-4" />
      ) : (
        <MapPinCheck className="w-4 h-4" />
      )}
    </Button>
  </div>
);

export default function HostGame() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const gameFormRef = useRef<GameFormRef>(null);

  // Data fetching
  const { data: hostedActivities = [] } = useActivitiesByHost(user?._id);
  const { data: allSportTypes = [] } = useGetAllSportTypes();

  // State management
  const {
    radius,
    selectedSportType,
    userLocation,
    enableLocationPicker,
    venuesLoading,
    setRadius,
    setEnableLocationPicker,
    setVenuesLoading,
    handleSportChange,
  } = useHostGameState();

  // Hosted locations state management
  const [hostedLocations, setHostedLocations] = useState<HostedLocation[]>([]);

  // Location handlers
  const {
    handleChooseLocation,
    handleRemoveCustomLocation,
    toggleLocationPicker,
    handleClearCustomLocation,
  } = useLocationHandlersWithHostedLocations(
    gameFormRef,
    setHostedLocations,
    setEnableLocationPicker
  );

  const activeHostedActivities = hostedActivities.filter(
    (activity) =>
      activity.status !== "COMPLETED" && activity.status !== "CANCELLED"
  );

  // Process hosted activities into locations
  useHostedLocations(activeHostedActivities, allSportTypes, setHostedLocations);

  // Derived data
  const upcomingGames = hostedActivities
    .filter((game) => game.status === "UPCOMING")
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleViewAll = () => {
    navigate(`${routes.profile.path}?tab=hosted`);
  };

  const handleToggleLocationPicker = () => {
    toggleLocationPicker(enableLocationPicker);
  };

  return (
    <ProtectedPageWrapper>
      <div className="flex flex-col">
        <HostGameHeader />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <GameForm
              ref={gameFormRef}
              onClearCustomLocation={handleClearCustomLocation}
              onSportChange={handleSportChange}
            />
          </div>
          <div className="lg:col-span-2 flex flex-col">
            <MapControls
              radius={radius}
              enableLocationPicker={enableLocationPicker}
              onRadiusChange={setRadius}
              onToggleLocationPicker={handleToggleLocationPicker}
              venuesLoading={venuesLoading}
            />

            {/* Map Container with calculated height */}
            <div className="flex-1 min-h-0">
              <Card className="h-full p-0">
                <CardContent className="p-0 h-full">
                  <MapComponent
                    height="100%"
                    showSportVenues={true}
                    onChooseLocation={handleChooseLocation}
                    onRemoveCustomLocation={handleRemoveCustomLocation}
                    radius={radius}
                    userLocation={userLocation}
                    hostedLocations={hostedLocations}
                    enableLocationPicker={enableLocationPicker}
                    selectedSportType={selectedSportType}
                    onVenuesLoadingChange={setVenuesLoading}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        <HostedGamesSection
          upcomingGames={upcomingGames}
          onViewAll={handleViewAll}
        />
      </div>
    </ProtectedPageWrapper>
  );
}
