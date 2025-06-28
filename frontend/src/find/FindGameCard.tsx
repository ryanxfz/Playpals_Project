import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, MapPin, Users, LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Game {
  id: string | undefined;
  title: string;
  description: string;
  sport: string;
  status: string;
  date: string;
  time: string;
  location: string;
  players: string;
}
interface FindGameCardProps {
  game: Game;
  onClick: () => void;
}

export default function FindGameCard({ game, onClick }: FindGameCardProps) {
  const getSportColor = (sport: string) => {
    const colors: Record<string, string> = {
      Soccer: "bg-[var(--soccer)] text-white",
      Tennis: "bg-[var(--tennis)] text-white",
      Basketball: "bg-[var(--basketball)] text-white",
      Running: "bg-blue-500 text-white",
    };
    return colors[sport] || "bg-gray-500 text-white";
  };

  const formattedDate = game.date ? new Date(game.date).toLocaleDateString() : "";
  const formattedTime = game.date ? new Date(game.date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  }) : "";
  //const playerCount = `${game.currentPlayers || 0}/${game.maxPlayers || 0}`;

  return (
    <Card 
      className="h-full hover:shadow-md transition-shadow flex flex-col cursor-pointer" 
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="default" className={getSportColor(game.sport)}>
                {game.sport}
              </Badge>
              <LocateFixed className="w-4 h-4 text-primary" />
            </div>
            <CardTitle className="text-base font-semibold">
              {game.title}
            </CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pb-2 pt-0 flex-1 flex flex-col">
        <div className="text-xs text-muted-foreground space-y-1 mb-auto">
          {game.description && (
            <p className="text-sm text-gray-600 mb-2">{game.description}</p>
          )}
          <div className="flex items-center gap-2">
            <Calendar className="w-3 h-3" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3 h-3" />
            <span>{formattedTime}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3 h-3" />
            <span>{game.location || "Location not specified"}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-3 h-3" />
            <span>{} players joined</span>
          </div>
        </div>
        <div className="flex justify-end mt-2">
          <Button variant="default" size="sm">Join</Button>
        </div>
      </CardContent>
    </Card>
  );
}