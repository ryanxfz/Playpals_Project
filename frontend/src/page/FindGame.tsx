import { useEffect, useState } from "react";
import MapComponent from "../common/map/MapComponent";
import ActivityCard from "@/find/ActivityCard";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import RadiusSelector from "@/common/selector/RadiusSelector";
import ProtectedPageWrapper from "@/components/ui/page-wrapper";
import { activityService } from "@/services/activity.service";
import { venueService} from "@/services/venue.service";
import type { IActivity } from "@/services/activity.service";
import type { IVenue } from "@/services/venue.service";
import type { ISportType } from "@/services/sporttype.service";
import { sportTypeService } from "@/services/sporttype.service";
import { useAuth } from "@/hooks/useAuth";
import { useGetJoinedActivities } from "@/hooks/useUserActivity";

interface ActivityVenue extends IActivity{
  venueDetails: IVenue;
  sportTypeDetails: ISportType;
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
  const auth = useAuth();
  const { user } = auth;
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
  const { data: joinedActivities} = useGetJoinedActivities(user?._id);


  useEffect(() => {
    const fetchActivities = async () => {
    const joinedIds = joinedActivities?.map((j) => j.activityId) ?? [];
    const rawActivities = await activityService.getAllActivities();
    const availableActivities = rawActivities.filter(
      (activity) => !joinedIds.includes(activity._id!)
    );
    const upcomingActivities = availableActivities.filter(
      (activity) => activity.status == 'upcoming'
    );
    const enriched = ( await Promise.all(upcomingActivities.map(async (activity) => {
      try {
        let venueDetails: IVenue;
        if (typeof activity.venue === "string") {
            venueDetails = await venueService.getVenueById(activity.venue);
        } else if (
          activity.venue &&
          typeof activity.venue === "object" &&
          "name" in activity.venue &&
          "address" in activity.venue &&
          "location" in activity.venue
        ) {
          venueDetails = activity.venue as unknown as IVenue;
        } else {
          throw new Error("Invalid venue object for activity: " + activity._id);
        }

        if (!venueDetails || !venueDetails.location) {
          console.warn("Venue missing or invalid for activity:", activity._id);
          return null;
        }
              // 2. Get sport type
        let sportTypeDetails: ISportType;
        if (typeof activity.sportType === "string") {
          sportTypeDetails = await sportTypeService.getSportTypeById(activity.sportType);
        } else {
          sportTypeDetails = activity.sportType as ISportType;
        }
        return {
          ...activity,
          date: new Date(activity.date), // always convert!
          venueDetails,
          sportTypeDetails
        };
      } catch (e) {
        console.error(`Failed to fetch venue for activity ${activity._id}:`, e);
        return null;
      }
    })
  )).filter((a): a is ActivityVenue => a !== null);
    setActivities(enriched);
  };
  fetchActivities();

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

  // const filteredActivities = activities.filter(
  //   (activity) =>
  //     activity.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
  //     activity.sport?.toLowerCase().includes(searchQuery.toLowerCase())
  // );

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
                  <ActivityCard
                    key={activity._id}
                    activity={activity}
                    sportName={activity.sportTypeDetails.sportName}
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