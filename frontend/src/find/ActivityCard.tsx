import { Button } from "@/components/ui/button";
import { LocateFixed } from "lucide-react";
import type { IActivity } from "@/services/activity.service";

export default function ActivityCard({
  activity,
  sportName,
  onClick,
}: {
  activity: IActivity;
  sportName: string;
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
            {sportName}
          </span>
          <LocateFixed className="inline-block ml-1 text-primary cursor-pointer" />
        </div>
        <span className="text-sm text-gray-500">
          {activity.date ? activity.date.toLocaleString() : ""}
        </span>
      </div>
      <div className="mb-4">
        <h3 className="text-md font-semibold">{activity.title}</h3>
        <p className="text-sm text-gray-600">{activity.description}</p>
      </div>
      <div className="flex justify-end">
        <Button>Join</Button>
      </div>
    </div>
  );
}