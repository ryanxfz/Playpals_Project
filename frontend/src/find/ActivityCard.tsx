import { Button } from "@/components/ui/button";
import { LocateFixed } from "lucide-react";

interface Activity {
  id: string;
  name: string;
  description?: string;
  time?: Date;
  sport?: string;
  maxPlayers?: number;
  hostId?: string;
}

export default function ActivityCard({
  activity,
  onClick,
}: {
  activity: Activity;
  onClick: () => void;
}) {
  return (
    <div
      className="p-4 border rounded-lg shadow-sm hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 ">
          <span className="text-sm font-medium text-green-600">
            {activity.sport}
          </span>
          <LocateFixed className="inline-block ml-1 text-primary cursor-pointer" />
        </div>
        <span className="text-sm text-gray-500">
          {activity.time ? activity.time.toLocaleString() : ""}
        </span>
      </div>
      <div className="mb-4">
        <h3 className="text-md font-semibold">{activity.name}</h3>
        <p className="text-sm text-gray-600">{activity.description}</p>
      </div>
      <div className="flex justify-end">
        <Button>Join</Button>
      </div>
    </div>
  );
}
