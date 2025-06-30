import GameCard from "@/common/host/GameCard";
import GameForm from "@/common/host/GameForm";
import MapComponent from "@/common/map/MapComponent";
import { Card, CardContent } from "@/components/ui/card";
import { useRef, useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useActivitiesByHost } from "@/hooks/useActivities";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { routes } from "@/constants";
import ProtectedPageWrapper from "@/components/ui/page-wrapper";
import RadiusSelector from "@/common/filter/RadiusSelector";

interface Location {
  address: string;
  latitude: number;
  longitude: number;
}

export default function HostGame() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: hostedActivities = [] } = useActivitiesByHost(user?._id || "");
  console.log(hostedActivities);

  const upcomingGames = hostedActivities
    .filter((game) => game.status === "upcoming")
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const gameFormRef = useRef<{
    handleLocationFromMap: (location: Location) => void;
  }>(null);

  const handleChooseLocation = (location: {
    address: string;
    latitude: number;
    longitude: number;
  }) => {
    if (gameFormRef.current) {
      gameFormRef.current.handleLocationFromMap(location);
    }
  };

  const handleViewAll = () => {
    navigate(`${routes.profile.path}?tab=hosted`);
  };

  const [radius, setRadius] = useState(5);
  const [userLocation, setUserLocation] = useState<
    | {
        latitude: number;
        longitude: number;
      }
    | undefined
  >(undefined);

  const [hostedVenueLocations, setHostedVenueLocations] = useState<
    Array<{
      latitude: number;
      longitude: number;
    }>
  >([]);

  console.log(hostedActivities);

  useEffect(() => {
    if (hostedActivities.length > 0) {
      const locations = hostedActivities
        .map((activity) => {
          // Extract venue location from hosted activities
          let venue = activity.venue;
          if (
            venue &&
            typeof venue === "object" &&
            "location" in venue &&
            typeof venue.location === "object" &&
            venue.location !== null &&
            "latitude" in venue.location &&
            "longitude" in venue.location
          ) {
            const location = venue.location as {
              latitude: number;
              longitude: number;
            };
            return {
              latitude: location.latitude,
              longitude: location.longitude,
            };
          }
          return null;
        })
        .filter(
          (loc): loc is { latitude: number; longitude: number } => loc !== null
        );

      setHostedVenueLocations(locations);
    }
  }, [hostedActivities]);

  useEffect(() => {
    // Get user's location
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        console.warn("Unable to retrieve location:", error);
      }
    );
  }, []);

  return (
    <ProtectedPageWrapper>
      <div className="flex flex-col">
        <div className="mb-4">
          <h1 className="text-2xl font-bold mb-2">Host Game</h1>
          <p className="text-sm text-gray-600 mb-4">
            Organize your own sports activity and invite players to join. Fill
            in the details below to create a new game.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <GameForm ref={gameFormRef} />
          </div>
          <div className="lg:col-span-2 flex flex-col">
            {/* Radius Selector */}
            <div className="mb-4 flex-shrink-0">
              <RadiusSelector value={radius} onValueChange={setRadius} />
            </div>
            {/* Map Container with calculated height */}
            <div className="flex-1 min-h-0">
              <Card className="h-full p-0">
                <CardContent className="p-0 h-full">
                  <MapComponent
                    height="100%"
                    showSportVenues={true}
                    onChooseLocation={handleChooseLocation}
                    radius={radius}
                    userLocation={userLocation}
                    hostedVenueLocations={hostedVenueLocations}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
        <div className="my-12">
          <div className="flex justify-between">
            <h2 className="text-2xl font-bold tracking-tight mb-6">
              Your Hosted Games
            </h2>
            <Button
              size="sm"
              variant="outline"
              onClick={handleViewAll}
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
            <div className="text-center p-8">
              <h3 className="text-lg font-medium text-gray-500">
                You have no upcoming hosted games
              </h3>
              <p className="text-sm text-gray-400 mt-2">
                Create a new game above to get started
              </p>
            </div>
          )}
        </div>
      </div>
    </ProtectedPageWrapper>
  );
}
