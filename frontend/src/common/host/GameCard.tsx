import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, MapPin, Users } from "lucide-react";
import { getSportColor, getStatusColor } from "@/constants";
import type { IActivity, ActivityVenue, ActivitySportType } from "@/services/activity.service";
import { useGetSportTypeById } from "@/hooks/useSportType";
import { useVenueById } from "@/hooks/useVenue";
import { useGetJoinedUsers } from "@/hooks/useUserActivity";

function isVenueObject(venue: ActivityVenue): venue is { _id: string; name: string; address: string; location?: { latitude: number; longitude: number } } {
  return typeof venue === "object" && venue !== null && "_id" in venue;
}

function isSportTypeObject(sportType: ActivitySportType): sportType is { _id: string; sportName: string } {
  return typeof sportType === "object" && sportType !== null && "_id" in sportType;
}

interface GameCardProps {
  game: IActivity;
}

export default function GameCard({ game }: GameCardProps) {
  // Handle both populated and non-populated sportType
  const sportTypeId = isSportTypeObject(game.sportType) ? game.sportType._id : game.sportType;
  const { data: sportType } = useGetSportTypeById(typeof game.sportType === 'string' ? sportTypeId : undefined);

  // Handle both populated and non-populated venue
  let venueId: string | undefined;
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
    sport: isSportTypeObject(game.sportType) ? game.sportType.sportName : (sportType?.sportName || "Sport"),
    date: new Date(game.date).toLocaleDateString(),
    time: new Date(game.date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    location: isVenueObject(game.venue) ? game.venue.address : (venue?.address || "Location not specified"),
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
