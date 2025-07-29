import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import MapComponent from "../common/map/MapComponent";
import FindGameCard from "@/find/FindGameCard";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import RadiusSelector from "@/common/filter/RadiusSelector";
import ProtectedPageWrapper from "@/components/ui/page-wrapper";
import { useAuth } from "@/hooks/useAuth";
import { useFindActivity } from "@/hooks/useActivities";
import { calculateDistance } from "@/lib/utils";
import { SportTypeSelector } from "@/common/filter/SportTypeSelector";
import { updatePastActivitiesStatus } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { useJoinActivity, useGetJoinedUsers } from "@/hooks/useUserActivity";
import { useEnrichedActivities } from "@/hooks/useEnrichedActivities";
import { useUserLocation } from "@/hooks/useUserLocation";
import type { ActivityVenue } from "@/hooks/useEnrichedActivities";
import { toast } from "sonner";
// Component to filter individual activity based on real-time player count
function ActivityWithRealTimeFilter({
  activity,
  isSelected,
  onCardClick,
  onJoin,
}: {
  activity: ActivityVenue;
  isSelected: boolean;
  onCardClick: () => void;
  onJoin: (e: React.MouseEvent) => void;
}) {
  const { data: joinedUsers } = useGetJoinedUsers(activity._id);
  const currentPlayerCount = joinedUsers?.length || 0;

  // Don't render if activity is full
  if (currentPlayerCount >= activity.maxPlayers) {
    return null;
  }

  return (
    <FindGameCard
      game={activity}
      isSelected={isSelected}
      onClick={onCardClick}
      onJoin={onJoin}
    />
  );
}

export default function FindGames() {
  const auth = useAuth();
  const joinActivityMutation = useJoinActivity();
  const { user } = auth;
  const { data: availableActivities = [] } = useFindActivity(user?._id);

  const [mapViewState, setMapViewState] = useState({
    longitude: 8.6512,
    latitude: 49.8728,
    zoom: 13,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [radius, setRadius] = useState(2);
  const [selectedSportType, setSelectedSportType] = useState("");
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(
    null
  );
  const [isLoadingFilter, setIsLoadingFilter] = useState(false);

  const queryClient = useQueryClient();
  const userLocation = useUserLocation();
  const [isEnrichingData, setIsEnrichingData] = useState(true);
  const { activities, clearProcessed } =
    useEnrichedActivities(availableActivities);

  useEffect(() => {
    if (availableActivities.length > 0 && activities.length > 0) {
      setIsEnrichingData(false);
    } else if (availableActivities.length === 0) {
      setIsEnrichingData(false);
    }
  }, [availableActivities.length, activities.length]);

  // Determine overall loading state
  const isLoading = isEnrichingData || isLoadingFilter;

  // Handle loading state for radius changes
  const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  useEffect(() => {
    setIsLoadingFilter(true);
    
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
    }
    
    loadingTimeoutRef.current = setTimeout(() => {
      setIsLoadingFilter(false);
    }, 500); // 500ms delay to simulate filtering
    
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, [radius, selectedSportType]);

  useEffect(() => {
    updatePastActivitiesStatus()
      .then((count) => {
        if (count > 0) {
          queryClient.invalidateQueries({ queryKey: ["activities"] });
        }
      })
      .catch((error) => console.error("Failed to update activities:", error));
  }, [queryClient]);

  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      if (selectedSportType && selectedSportType !== "all") {
        if (activity.sportTypeDetails._id !== selectedSportType) {
          return false;
        }
      }
      if (userLocation) {
        const distance = calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          activity.venueDetails.location.latitude,
          activity.venueDetails.location.longitude
        );
        if (distance > radius) return false;
      }
      if (searchQuery) {
        return (
          activity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          activity.sportTypeDetails.sportName
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          activity.description
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase())
        );
      }
      return true;
    });
  }, [activities, selectedSportType, userLocation, radius, searchQuery]);

  const markers = useMemo(() => {
    return filteredActivities.map((activity) => ({
      id: activity._id,
      longitude: activity.venueDetails.location.longitude,
      latitude: activity.venueDetails.location.latitude,
      sport: activity.sportTypeDetails.sportName ?? "",
      label: activity.title,
      isSelected: activity._id === selectedActivityId,
    }));
  }, [filteredActivities, selectedActivityId]);

  const handleCardClick = useCallback(
  (activityId: string, longitude: number, latitude: number) => {
    setSelectedActivityId(null); // clear it temporarily

      setTimeout(() => {
        setSelectedActivityId(activityId); // re-set it to trigger popup
        setMapViewState((prevState) => ({
          ...prevState,
          longitude,
          latitude,
        }));
      }, 10); // short delay is enough
    },
    []
  );

  const handleJoin = useCallback(
    (e: React.MouseEvent, activityId: string) => {
      e.stopPropagation();
      if (!user?._id || !activityId || joinActivityMutation.isPending) return;

      joinActivityMutation.mutate(
        {
          userId: user._id,
          activityId: activityId,
        },
        {
          onSuccess: () => {
            toast.success("Activity Joined Succesfully!");
            clearProcessed();
          },
          onError: (error) => {
            console.error("Failed to join activity:", error);
          },
        }
      );
    },
    [user?._id, joinActivityMutation, clearProcessed]
  );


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
            <div className="flex items-center gap-4">
              <SportTypeSelector
                value={selectedSportType}
                onValueChange={setSelectedSportType}
              />
            </div>
            <div className="flex items-center gap-4">
              <RadiusSelector value={radius} onValueChange={setRadius} loading={isLoadingFilter} />
            </div>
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
                {isLoading ? (
                // Loading state
                <div className="flex flex-col items-center justify-center py-8 space-y-2">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                  <p className="text-sm text-gray-500">Loading activities...</p>
                </div>
              ) : filteredActivities.length === 0 ? (
              // Empty state
                <div className="flex flex-col items-center justify-center py-8 space-y-2">
                  <p className="text-sm text-gray-500">No activities found</p>
                  <p className="text-xs text-gray-400">Try adjusting your filters</p>
                </div>
              ) : (
                // Activities list
                filteredActivities.map((activity) => (
                  <ActivityWithRealTimeFilter
                    key={activity._id}
                    activity={activity}
                    isSelected={activity._id === selectedActivityId}
                    onCardClick={() =>
                      handleCardClick(
                        activity._id || "",
                        activity.venueDetails.location.longitude,
                        activity.venueDetails.location.latitude
                    )
                  }
                  onJoin={(e) => handleJoin(e, activity._id!)}
                />
              ))
            )}
          </div>
        </ScrollArea>
      </div>
      </div>
      </div>
    </ProtectedPageWrapper>
  );
}
