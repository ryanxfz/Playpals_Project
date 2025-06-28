import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, MapPin, Users } from "lucide-react";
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
  joinedPlayers: string;
  maxPlayers: string;
}
interface FindGameCardProps {
  game: Game;
  onClick: () => void;
  isSelected?: boolean;
}

export default function FindGameCard({ game, onClick, isSelected = false }: FindGameCardProps) {
  const getSportColor = (sport: string) => {
    const colors: Record<string, string> = {
      Soccer: "bg-[var(--soccer)] text-white",
      Tennis: "bg-[var(--tennis)] text-white",
      Basketball: "bg-[var(--basketball)] text-white",
      Running: "bg-blue-500 text-white",
      Badminton: "bg-gray-500 text-white"
    };
    return colors[sport] || "bg-gray-500 text-white";
  };

  const formattedDate = game.date ? new Date(game.date).toLocaleDateString() : "";
  const formattedTime = game.date ? new Date(game.date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  }) : "";

  return (
    <Card 
      className={`h-full hover:shadow-md transition-shadow flex flex-col cursor-pointer`} 
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between w-full">
          {/* Title and description on the left */}
          <div className="space-y-1 flex-grow">
            <CardTitle className="text-base font-semibold">
              {game.title}
            </CardTitle>
            <CardDescription>
              {game.description && (
                <p className="text-xs text-gray-600">{game.description}</p>
              )}
            </CardDescription>
          </div>
          
          {/* Badge on the far right */}
          <div className="ml-2">
            <Badge 
              variant="secondary" 
              className={`${getSportColor(game.sport)} text-2xs py-1 px-1 h-5 rounded-md text-[10px]`}
            >
              {game.sport}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pb-2 pt-0 flex-1 flex flex-col">
        <div className="text-xs text-muted-foreground space-y-1 mb-4">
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
            <span>{game.joinedPlayers || "0"} / {game.maxPlayers || "0"} players joined </span>
          </div>
        </div>
        
        {/* Join button positioned at the bottom left */}
        <div className="mt-auto">
          <Button variant="default" size="sm" className="bg-indigo-600 hover:bg-indigo-700">
            Join
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}