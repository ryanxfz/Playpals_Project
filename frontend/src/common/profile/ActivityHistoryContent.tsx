import type { IUserActivity } from "@/services/useractivity.service";
import type { IActivity } from "@/services/activity.service";
import GameCard from "../host/GameCard";

interface ActivityHistoryContentProps {
  activities: IUserActivity[] | IActivity[] | undefined;
}

const extractActivityData = (
  activity: IUserActivity | IActivity
): IActivity | null => {
  if ("title" in activity && "sportType" in activity && "date" in activity) {
    return activity as IActivity;
  }

  if (
    "activityId" in activity &&
    typeof activity.activityId === "object" &&
    activity.activityId !== null
  ) {
    return activity.activityId as IActivity;
  }

  return null;
};

const generateKey = (
  activity: IUserActivity | IActivity,
  index: number
): string => {
  const activityData = extractActivityData(activity);

  if (activityData?._id) {
    return activityData._id;
  }

  // Fallback for IUserActivity with string activityId
  if ("activityId" in activity && typeof activity.activityId === "string") {
    return activity.activityId;
  }

  return `activity-${index}`;
};

const ActivityCard = ({
  activity,
}: {
  activity: IUserActivity | IActivity;
}) => {
  const activityData = extractActivityData(activity);

  if (!activityData) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        Activity data not available
      </div>
    );
  }

  return <GameCard game={activityData} />;
};

export const ActivityHistoryContent = ({
  activities,
}: ActivityHistoryContentProps) => {
  if (!activities?.length) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        No games found
      </div>
    );
  }

  const containerHeight = "calc(100vh - 230px)";

  return (
    <div className="h-full">
      <div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 grid-rows-2 gap-4 p-4"
        style={{ height: containerHeight, maxHeight: containerHeight }}
      >
        {activities.slice(0, 6).map((activity, index) => (
          <div key={generateKey(activity, index)} className="h-full">
            <ActivityCard activity={activity} />
          </div>
        ))}
      </div>
    </div>
  );
};
