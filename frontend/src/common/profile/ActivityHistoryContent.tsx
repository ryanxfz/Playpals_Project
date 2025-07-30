import type { IPopulatedUserActivity } from "@/services/useractivity.service";
import type { IActivity } from "@/services/activity.service";
import ProfileGameCard from "./ProfileGameCard";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ActivityHistoryContentProps {
  activities: IPopulatedUserActivity[] | IActivity[] | undefined;
  type: string;
}

const extractActivityData = (
  activity: IPopulatedUserActivity | IActivity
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
  activity: IPopulatedUserActivity | IActivity,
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
  type,
}: {
  activity: IPopulatedUserActivity | IActivity;
  type: string;
}) => {
  const activityData = extractActivityData(activity);

  if (!activityData) {
    return <div className="p-4 text-center text-muted-foreground"></div>;
  }

  return <ProfileGameCard game={activityData} type={type} />;
};

export const ActivityHistoryContent = ({
  activities,
  type,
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
      <ScrollArea className="h-full" style={{ maxHeight: containerHeight }}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 pb-4">
          {activities.map((activity, index) => (
            <div key={generateKey(activity, index)}>
              <ActivityCard activity={activity} type={type} />
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};
