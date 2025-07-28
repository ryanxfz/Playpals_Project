import MapComponent from "@/common/map/MapComponent";
import { headerHeight } from "@/constants";
import { useActivities } from "@/hooks/useActivities";
import { useEnrichedActivities } from "@/hooks/useEnrichedActivities";
import { useMemo } from "react";

export default function MapSection() {
  // Fetch raw activities data
  const { data: rawActivities = [] } = useActivities();
  
  // Filter to only upcoming activities for the landing page
  const upcomingActivities = useMemo(() => {
    return rawActivities.filter(activity => activity.status === "upcoming");
  }, [rawActivities]);
  
  // Enrich activities with venue and sport type details
  const { activities: enrichedActivities } = useEnrichedActivities(upcomingActivities);

  // Create markers from enriched activities data
  const markers = useMemo(() => {
    return enrichedActivities.map((activity) => ({
      id: activity._id,
      longitude: activity.venueDetails.location.longitude,
      latitude: activity.venueDetails.location.latitude,
      sport: activity.sportTypeDetails.sportName ?? "",
      label: activity.title,
      description: activity.description,
      isSelected: false, // No selection needed for landing page
    }));
  }, [enrichedActivities]);

  return (
    <section className={`h-[calc(100vh-${headerHeight})] bg-section`}>
      <div className="px-12 py-4 w-full">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col items-center">
            <h1 className="text-3xl font-bold">Discover Games Near You</h1>
          </div>
          <div className="h-[80vh]">
            <MapComponent 
              markers={markers}
              showSportVenues={false}
              height="100%"
              width="100%"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
