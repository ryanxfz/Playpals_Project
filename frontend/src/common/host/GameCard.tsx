import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, MapPin, Users } from "lucide-react";
import { getSportColor, getStatusColor } from "@/constants";
import type { IActivity } from "@/services/activity.service";
import { useGetSportTypeById } from "@/hooks/useSportType";
import { useVenueById } from "@/hooks/useVenue";
import { useGetJoinedUsers } from "@/hooks/useUserActivity";
import type { ActivityVenue } from "@/services/activity.service";

function isVenueObject(venue: ActivityVenue): venue is { _id: string } {
  return typeof venue === "object" && venue !== null && "_id" in venue;
}

interface GameCardProps {
  game: IActivity;
}

export default function GameCard({ game }: GameCardProps) {
  const { data: sportType } = useGetSportTypeById(game.sportType);

  let venueId = "";
  if (game.venue) {
    if (isVenueObject(game.venue)) {
      venueId = game.venue._id;
    } else {
      venueId = String(game.venue);
    }
  }
  const { data: venue } = useVenueById(venueId);
  const { data: joinedUsers } = useGetJoinedUsers(game._id);

  const gameData = {
    sport: sportType?.sportName || "Sport",
    date: new Date(game.date).toLocaleDateString(),
    time: new Date(game.date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    location: venue?.address || "Location not specified",
    players: `${joinedUsers?.length || 0}/${game.maxPlayers || 0}`,
  };

  return (
    <Card className="h-full hover:shadow-md transition-shadow flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge
                variant="default"
                className={getSportColor(gameData.sport)}
              >
                {gameData.sport}
              </Badge>
              <Badge variant="default" className={getStatusColor(game.status)}>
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
            <span>{gameData.date}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3 h-3" />
            <span>{gameData.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3 h-3" />
            <span>{gameData.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-3 h-3" />
            <span>{gameData.players} players joined</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
