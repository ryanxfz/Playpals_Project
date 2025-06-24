import GameCard from "@/common/host/GameCard";
import GameForm from "@/common/host/GameForm";
import MapComponent from "@/common/MapComponent";
import { Card, CardContent } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { venueService } from "@/services/venue.service";
import type { IVenue } from "@/services/venue.service";

const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in kilometers
};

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
      time: "7:30 PM",
      location: "Downtown Court",
      players: "2/5",
    },
  ]);

  const [radius, setRadius] = useState(5); // Default radius in kilometers
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(
    null
  );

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
          <GameForm />
        </div>
        <div className="lg:col-span-2">
          <Card className="h-full p-0">
            <CardContent className="p-0 h-full">
              {/* Radius Selector */}
              <div className="flex items-center gap-4 p-4">
                <label htmlFor="radius" className="text-sm font-medium">
                  Radius (km):
                </label>
                <select
                  id="radius"
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  className="border rounded p-2"
                >
                  <option value={2}>2 km</option>
                  <option value={5}>5 km</option>
                  <option value={10}>10 km</option>
                  <option value={20}>20 km</option>
                  <option value={50}>50 km</option>
                </select>
              </div>

              {/* Map Component */}
              <MapComponent
                height="100%"
                showSportVenues={true}
                radius={radius}
                userLocation={userLocation}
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