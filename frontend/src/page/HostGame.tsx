import GameCard from "@/common/host/GameCard";
import GameForm from "@/common/host/GameForm";
import MapComponent from "@/common/map/MapComponent";
import { Card, CardContent } from "@/components/ui/card";
import { useRef, useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useActivitiesByHost } from "@/hooks/useActivities";
import { useGetSportTypeById } from "@/hooks/useSportType";
import type { IActivity, ActivityVenue } from "@/services/activity.service";
import { useVenueById } from "@/hooks/useVenue";
import { useGetJoinedUsers } from "@/hooks/useUserActivity";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { routes } from "@/constants";
import ProtectedPageWrapper from "@/components/ui/page-wrapper";
import RadiusSelector from "@/common/selector/RadiusSelector";
// import { venueService } from "@/services/venue.service";
// import type { IVenue } from "@/services/venue.service";

interface Location {
  address: string;
  latitude: number;
  longitude: number;
}

// const calculateDistance = (
//   lat1: number,
//   lon1: number,
//   lat2: number,
//   lon2: number
// ): number => {
//   const R = 6371; // Earth's radius in kilometers
//   const dLat = ((lat2 - lat1) * Math.PI) / 180;
//   const dLon = ((lon2 - lon1) * Math.PI) / 180;
//   const a =
//     Math.sin(dLat / 2) * Math.sin(dLat / 2) +
//     Math.cos((lat1 * Math.PI) / 180) *
//       Math.cos((lat2 * Math.PI) / 180) *
//       Math.sin(dLon / 2) *
//       Math.sin(dLon / 2);
//   const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//   return R * c; // Distance in kilometers
// };

function isVenueObject(venue: ActivityVenue): venue is { _id: string } {
  return typeof venue === "object" && venue !== null && "_id" in venue;
}

// Change the prop type to match what's coming from useActivitiesByHost
const GameCardWrapper = ({ game }: { game: IActivity }) => {
  const { data: sportType } = useGetSportTypeById(game.sportType);

  let venueId = "";
  if (game.venue) {
    if (isVenueObject(game.venue)) {
      venueId = game.venue._id;
    } else {
      venueId = String(game.venue);
    }
  }
  const { data: venue } = useVenueById(venueId);
  const { data: joinedUsers } = useGetJoinedUsers(game._id);

  return (
    <GameCard
      game={{
        id: game._id,
        title: game.title,
        sport: sportType?.sportName || "Sport",
        status: new Date(game.date) < new Date() ? "Completed" : "Upcoming",
        date: new Date(game.date).toLocaleDateString(),
        time: new Date(game.date).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        location: venue?.address || "Location not specified",
        players: `${joinedUsers?.length || 0}/${game.maxPlayers || 0}`,
      }}
    />
  );
};

export default function HostGame() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: hostedActivities = [] } = useActivitiesByHost(user?._id || "");

  const gameFormRef = useRef<{
    handleLocationFromMap: (location: Location) => void;
  }>(null);

  const handleMapMarkerClick = (location: {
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

  const [radius, setRadius] = useState(5); // Default radius in kilometers
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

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
          <div className="lg:col-span-2">
            {/* Radius Selector positioned above the map */}
            <div className="mb-4">
              <RadiusSelector value={radius} onValueChange={setRadius} />
            </div>
            <Card className="h-full p-0">
              <CardContent className="p-0 h-full">
                <MapComponent
                  height="100%"
                  showSportVenues={true}
                  onMarkerClick={handleMapMarkerClick}
                  radius={radius}
                  userLocation={userLocation}
                />
              </CardContent>
            </Card>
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
          {hostedActivities && hostedActivities.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {hostedActivities.slice(0, 3).map((game) => (
                <GameCardWrapper key={game._id} game={game} />
              ))}
            </div>
          ) : (
            <div className="text-center p-8">
              <h3 className="text-lg font-medium text-gray-500">
                You have no hosted games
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
