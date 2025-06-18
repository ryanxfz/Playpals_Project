import GameCard from "@/common/host/GameCard";
import GameForm from "@/common/host/GameForm";
import MapComponent from "@/common/map/MapComponent";
import { Card, CardContent } from "@/components/ui/card";
import { useState, useRef } from "react";

interface Location {
  address: string;
  latitude: number;
  longitude: number;
}

export default function HostGame() {
  const [hostedGames] = useState([
    {
      id: 1,
      title: "Weekend Soccer Match",
      sport: "Soccer",
      status: "Completed",
      date: "Dec 15, 2024",
      time: "3:00 PM",
      location: "Central Park",
      players: "8/10",
    },
    {
      id: 2,
      title: "Morning Tennis Doubles",
      sport: "Tennis",
      status: "Completed",
      date: "Dec 22, 2024",
      time: "9:00 AM",
      location: "City Courts",
      players: "3/4",
    },
    {
      id: 3,
      title: "Friday Night Hoops",
      sport: "Basketball",
      status: "Upcoming",
      date: "Dec 8, 2024",
      time: "7:00 PM",
      location: "Community Center",
      players: "6/10",
    },
  ]);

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

  return (
    <div className="flex flex-col">
      <div className="mb-4">
        <h1 className="text-2xl font-bold mb-2">Host Game</h1>
        <p className="text-sm text-gray-600 mb-4">
          Organize your own sports activity and invite players to join. Fill in
          the details below to create a new game.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 ">
          <GameForm ref={gameFormRef} />
        </div>
        <div className="lg:col-span-2">
          <Card className="h-full p-0">
            <CardContent className="p-0 h-full">
              <MapComponent
                height="100%"
                showSportVenues={true}
                onMarkerClick={handleMapMarkerClick}
              />
            </CardContent>
          </Card>
        </div>
      </div>
      <div className="my-12">
        <h2 className="text-2xl font-bold tracking-tight mb-6">
          Your Hosted Games
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hostedGames.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      </div>
    </div>
  );
}
