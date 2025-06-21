import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, MapPin, Users } from "lucide-react";

interface Game {
  id: string | undefined;
  title: string;
  sport: string;
  status: string;
  date: string;
  time: string;
  location: string;
  players: string;
}

interface GameCardProps {
  game: Game;
}

export default function GameCard({ game }: GameCardProps) {
  const getStatusVariant = (status: string) => {
    type StatusVariant = "secondary" | "default" | "destructive";
    const variants: Record<string, StatusVariant> = {
      Completed: "secondary",
      Upcoming: "default",
      Cancelled: "destructive",
      Active: "default",
    };
    return variants[status] || "secondary";
  };

  const getSportColor = (sport: string) => {
    const colors: Record<string, string> = {
      Soccer: "bg-[var(--soccer)] text-white",
      Tennis: "bg-[var(--tennis)] text-white",
      Basketball: "bg-[var(--basketball)] text-white",
      Running: "bg-blue-500 text-white",
    };
    return colors[sport] || "bg-gray-500 text-white";
  };

  return (
    <Card className="h-full hover:shadow-md transition-shadow flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="default" className={getSportColor(game.sport)}>
                {game.sport}
              </Badge>
              <Badge variant={getStatusVariant(game.status)}>
                {game.status}
              </Badge>
            </div>
            <CardTitle className="text-base font-semibold">
              {game.title}
            </CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pb-2 pt-0 flex-1">
        <div className="text-xs text-muted-foreground space-y-1">
          <div className="flex items-center gap-2">
            <Calendar className="w-3 h-3" />
            <span>{game.date}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3 h-3" />
            <span>{game.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3 h-3" />
            <span>{game.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-3 h-3" />
            <span>{game.players} players joined</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}