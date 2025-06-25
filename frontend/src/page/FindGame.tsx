import { useEffect, useState } from "react";
import MapComponent from "../common/MapComponent";
import ActivityCard from "@/find/ActivityCard";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Activity {
  id: string;
  name: string;
  longitude: number;
  latitude: number;
  color?: string;
  description?: string;
  time?: Date;
  sport?: string;
  maxPlayers?: number;
  hostId?: string;
  venue?: string;
}

const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) => {
  const R = 6371; // Radius of the Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

export default function FindGames() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [mapViewState, setMapViewState] = useState({
    longitude: 8.6512, // default di lui
    latitude: 49.8728, // default di lui
    zoom: 13,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [radius, setRadius] = useState(5); //default radius in km
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  useEffect(() => {
    // mocked data
    const fetchActivities = async () => {
      const data = [
        {
          id: "1",
          name: "Long Run",
          longitude: 8.651811,
          latitude: 49.83033,
          color: "green",
          description: "A 10km trail run, pace 6:30min/km",
          time: new Date("2025-06-05T17:00"),
          sport: "Running",
          maxPlayers: 10,
          hostId: "user123",
        },
        {
          id: "2",
          name: "Road cycling",
          longitude: 8.631331,
          latitude: 49.872948,
          color: "blue",
          description:
            "Looking for cycling buddies for a ride from Darmstadt to Mainz.",
          time: new Date("2025-06-06T09:00"),
          sport: "Cycling",
          maxPlayers: 2,
          hostId: "user456",
        },
        {
          id: "3",
          name: "Burgerpark Pickup",
          longitude: 8.664685,
          latitude: 49.884979,
          color: "purple",
          description: "Pickup game at Burgerpark. All skill levels welcome.",
          time: new Date("2025-06-06T19:30"),
          sport: "Basketball",
          maxPlayers: 6,
          hostId: "user789",
        },
        {
          id: "4",
          name: "Spikeball",
          longitude: 8.557239319175311,
          latitude: 49.861905385788866,
          color: "orange",
          sport: "Spikeball",
          time: new Date("2025-06-07T15:00"),
          maxPlayers: 4,
          description: "Spikeball game at my backyard, bring your own ball",
        },
        {
          id: "5",
          name: "Spikeball",
          longitude: 8.557239319175311,
          latitude: 49.861905385788866,
          color: "orange",
          sport: "Spikeball",
          time: new Date("2025-06-07T15:00"),
          maxPlayers: 4,
          description: "Spikeball game at my backyard, bring your own ball",
        },
        {
          id: "6",
          name: "Spikeball",
          longitude: 8.557239319175311,
          latitude: 49.861905385788866,
          color: "orange",
          sport: "Spikeball",
          time: new Date("2025-06-07T15:00"),
          maxPlayers: 4,
          description: "Spikeball game at my backyard, bring your own ball",
        },
        {
          id: "7",
          name: "Ping Pong in Campus",
          longitude: 8.63851,
          latitude: 49.866674,
          color: "orange",
          sport: "Table Tennis",
          time: new Date("2025-06-07T15:00"),
          maxPlayers: 4,
          description:
            "Jemand Lust auf eine Runde Ping Pong nach der Vorlesung?",
        },
      ];
      setActivities(data);
    };

    fetchActivities();

    //get user location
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

  // Filter activities based on radius
  // Filter activities based on radius AND search query
  const filteredActivities = activities.filter((activity) => {
    // Radius filter
    if (userLocation) {
      const distance = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        activity.latitude,
        activity.longitude
      );
      if (distance > radius) return false;
    }

    // Search query filter
    if (searchQuery) {
      return (
        activity.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.sport?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return true; // If no search query, keep all activities within radius
  });

  const markers = filteredActivities.map((activity) => ({
    longitude: activity.longitude,
    latitude: activity.latitude,
    sport: activity.sport ?? "",
    label: activity.name,
    description: activity.description,
  }));

  const handleCardClick = (longitude: number, latitude: number) => {
    setMapViewState((prevState) => ({
      ...prevState,
      longitude,
      latitude,
    }));
  };

  // const filteredActivities = activities.filter(
  //   (activity) =>
  //     activity.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
  //     activity.sport?.toLowerCase().includes(searchQuery.toLowerCase())
  // );

  return (
    <div className="flex flex-col gap-4">
      {/* Header Section */}
      <div className="flex flex-row justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold mb-2">Find Local Games</h1>
          <p className="text-sm text-gray-600 mb-4">
            Browse and join sports games happening around you.
          </p>
        </div>
        <div className="flex flex-row items-center gap-4">
          {/* Radius Selector */}
          <div className="flex items-center gap-4">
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
              <option value={3}>3 km</option>
              <option value={5}>5 km</option>
              <option value={10}>10 km</option>
              <option value={20}>20 km</option>
              <option value={50}>50 km</option>
            </select>
          </div>
          {/* Search Bar */}
          <div className="w-80">
            <Input
              type="text"
              placeholder="Search by sport type, name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="focus-visible:border-transparent"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-row gap-6">
        <div className="flex-1">
          <div
            className="w-full rounded-lg overflow-hidden border"
            style={{
              height: "calc(100vh - 200px)",
            }}
          >
            <MapComponent
              markers={markers}
              showSportVenues={false}
              {...mapViewState}
              height="100%"
              width="100%"
            />
          </div>
        </div>

        <div className="w-80 flex flex-col h-full">
          <div className="flex-shrink-0 mb-4">
            <h2 className="text-lg font-bold">Games Nearby</h2>
          </div>
          <div className="flex-1 min-h-0">
            <ScrollArea style={{ height: "calc(100vh - 250px)" }}>
              <div className="flex flex-col gap-4 pr-4">
                {filteredActivities.length > 0 ? (
                  filteredActivities.map((activity) => (
                    <ActivityCard
                      key={activity.id}
                      activity={activity}
                      onClick={() =>
                        handleCardClick(activity.longitude, activity.latitude)
                      }
                    />
                  ))
                ) : (
                  <p className="text-sm text-gray-500 mb-2">
                    No games found within the selected radius.
                  </p>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </div>
  );
}
