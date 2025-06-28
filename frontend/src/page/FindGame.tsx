import { useEffect, useState } from "react";
import MapComponent from "../common/map/MapComponent";
import FindGameCard from "@/find/FindGameCard";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import RadiusSelector from "@/common/selector/RadiusSelector";
import ProtectedPageWrapper from "@/components/ui/page-wrapper";
import type { IActivity } from "@/services/activity.service";
import type { IVenue } from "@/services/venue.service";
import type { ISportType } from "@/services/sporttype.service";
import { useAuth } from "@/hooks/useAuth";
import { useFindActivity } from "@/hooks/useActivities";
import { calculateDistance } from "@/lib/utils";
import { useGetSportTypeById } from "@/hooks/useSportType";
import { useVenueById } from "@/hooks/useVenue";
import { useGetJoinedUsers } from "@/hooks/useUserActivity";

interface ActivityVenue extends IActivity{
  venueDetails: IVenue;
  sportTypeDetails: ISportType;
  playerCount: number;
}

export default function FindGames() {
  const auth = useAuth();
  const { user } = auth;
  const { data: availableActivities = [] } = useFindActivity(user?._id);
  
  const [activities, setActivities] = useState<ActivityVenue[]>([]);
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
  const getVenueDetails = (venueId: string) => {
    const { data: venueDetails, isLoading, error } = useVenueById(venueId);
    if (error) console.error(`Error fetching venue ${venueId}:`, error);
    return { venueDetails, isLoading };
  };

  const getSportTypeDetails = (sportTypeId: string) => {
    const { data: sportTypeDetails, isLoading, error } = useGetSportTypeById(sportTypeId);
    if (error) console.error(`Error fetching sport type ${sportTypeId}:`, error);
    return { sportTypeDetails, isLoading };
  };

  const getPlayerCount = (activityId: string) => {
    const { data: joinedUsers, isLoading, error } = useGetJoinedUsers(activityId);
    if (error) console.error(`Error fetching joined users for ${activityId}:`, error);
    return { joinedUsers, isLoading };
  };

  const processActivities = () => {
    const enrichedActivities = availableActivities
      .map(activity => {
        try {
          // Get venue data
          let venueData;
          if (typeof activity.venue === "string") {
            const { venueDetails, isLoading } = getVenueDetails(activity.venue);
            if (isLoading || !venueDetails) return null;
            venueData = venueDetails;
          } else if (
            activity.venue &&
            typeof activity.venue === "object" &&
            "name" in activity.venue &&
            "address" in activity.venue &&
            "location" in activity.venue
          ) {
            venueData = activity.venue as unknown as IVenue;
          } else {
            console.warn("Invalid venue object for activity:", activity._id);
            return null;
          }

          if (!venueData || !venueData.location) {
            console.warn("Venue missing or invalid for activity:", activity._id);
            return null;
          }
          
          // Get sport type
          let sportTypeData;
          if (typeof activity.sportType === "string") {
            const { sportTypeDetails, isLoading } = getSportTypeDetails(activity.sportType);
            if (isLoading || !sportTypeDetails) return null;
            sportTypeData = sportTypeDetails;
          } else {
            sportTypeData = activity.sportType as ISportType;
          }

          // Get player count
          if (!activity._id) return null;
          const { joinedUsers } = getPlayerCount(activity._id);
          if (!joinedUsers) return null;
          const playerCount = joinedUsers.length

          return {
            ...activity,
            date: new Date(activity.date),
            venueDetails: venueData,
            sportTypeDetails: sportTypeData,
            playerCount: playerCount
          };
        } catch (e) {
          console.error(`Failed to process activity ${activity._id}:`, e);
          return null;
        }
      })
      .filter((a): a is ActivityVenue => a !== null);

    setActivities(enrichedActivities);
  };

  processActivities();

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
        activity.venueDetails.location.latitude,
        activity.venueDetails.location.longitude,
      );
      if (distance > radius) return false;
    }

    // Search query filter
    if (searchQuery) {
      return (
        activity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.sportTypeDetails.sportName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return true; // If no search query, keep all activities within radius
  });

  const markers = filteredActivities.map((activity) => ({
    longitude: activity.venueDetails.location.longitude,
    latitude: activity.venueDetails.location.latitude,
    sport: activity.sportTypeDetails.sportName ?? "",
    label: activity.title,
    description: activity.description,
  }));

  const handleCardClick = (longitude: number, latitude: number) => {
    setMapViewState((prevState) => ({
      ...prevState,
      longitude,
      latitude,
    }));
  };

  return (
    <ProtectedPageWrapper>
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
              <RadiusSelector value={radius} onValueChange={setRadius} />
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

          <div className="w-80 flex flex-col">
            <h2 className="text-lg font-bold mb-4">Games Nearby</h2>
            <ScrollArea style={{ maxHeight: "calc(100vh - 250px)" }}>
              <div className="flex flex-col gap-4 pr-4">
                {filteredActivities.map((activity) => (
                <FindGameCard
                  key={activity._id}
                  game={{
                  id: activity._id,
                  title: activity.title,
                  description: activity.description || "",
                  sport: activity.sportTypeDetails.sportName || "Unknown",
                  status: activity.status || "Active",
                  date: activity.date.toISOString(),
                  time: activity.date.toISOString(),
                  location: activity.venueDetails.name,
                  players: activity.playerCount.toString()
                  }}
                  onClick={() =>
                  handleCardClick(activity.venueDetails.location.longitude, activity.venueDetails.location.latitude)
                  }
                />
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </ProtectedPageWrapper>
  );
}
