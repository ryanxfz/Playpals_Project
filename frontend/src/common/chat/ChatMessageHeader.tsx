import { Badge } from "@/components/ui/badge";

interface ChatMessageHeaderProps {
  activityTitle: string;
  memberCount: number;
  isConnected: boolean;
}

export default function ChatMessageHeader({
  activityTitle,
  memberCount,
  isConnected,
}: ChatMessageHeaderProps) {
  return (
    <div className="bg-white border-b border-gray-200 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-lg">
            💬
          </div>
          <div>
            <h1 className="font-semibold text-gray-900 truncate">
              {activityTitle}
            </h1>
            <div className="flex items-center gap-2">
              <p className="text-sm text-gray-600">
                {memberCount} members
              </p>
              <Badge 
                variant={isConnected ? "default" : "destructive"}
                className="text-xs"
              >
                {isConnected ? "Connected" : "Disconnected"}
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}