import type { IUserActivity } from '@/services/useractivity.service';
import type { IActivity } from '@/services/activity.service';
import GameCard from '../host/GameCard';
import { format } from 'date-fns';
import { useGetSportTypeById } from '@/hooks/useSportType';
import { useGetJoinedUsers } from '@/hooks/useUserActivity';

interface ActivityHistoryContentProps {
  activities: IUserActivity[] | IActivity[] | undefined;
}

const ActivityCard = ({ activity }: { activity: any }) => {
  const activityData = activity.activityId || activity;
  const date = new Date(activityData.date);
  
  const { data: sportType } = useGetSportTypeById(activityData.sportType);
  const { data: joinedUsers } = useGetJoinedUsers(activityData._id)
  
  const getActivityStatus = (date: Date) => {
    const now = new Date();
    if (date < now) {
      return "Completed";
    }
    return "Upcoming";
  };
  
  const game = {
    id: activityData._id,
    title: activityData.title || "Untitled",
    sport: sportType?.sportName || "Sport",
    status: getActivityStatus(date),
    date: format(date, 'MMM d, yyyy'),
    time: format(date, 'h:mm a'),
    location: activityData.venue?.name || "Location not specified",
    players: `${joinedUsers?.length || 0}/${activityData.maxPlayers || 0}`,
  };
  
  return <GameCard game={game} />;
};

export const ActivityHistoryContent = ({ activities } : ActivityHistoryContentProps) => {
  if (!activities || activities.length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        No games found
      </div>
    );
  }
  
  const containerHeight = "calc(100vh - 230px)";
  
  return (
    <div className="h-full">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 grid-rows-2 gap-4 p-4" style={{ height: containerHeight, maxHeight: containerHeight }}>
        {activities.slice(0, 6).map((activity: any) => (
          <div key={activity._id || (activity.activityId && activity.activityId._id)} className="h-full">
            <ActivityCard activity={activity} />
          </div>
        ))}
      </div>
    </div>
  );
};