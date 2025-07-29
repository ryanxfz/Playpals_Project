import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Ban, Calendar, Clock, MapPin, Users, Menu, MessageCircleMore, LogOut, Trash } from "lucide-react";
import { getSportColor, getStatusColor } from "@/constants";
import type { IActivity, ActivityVenue, ActivitySportType } from "@/services/activity.service";
import { useGetSportTypeById } from "@/hooks/useSportType";
import { useVenueById } from "@/hooks/useVenue";
import { useGetJoinedUsers, useLeaveActivity } from "@/hooks/useUserActivity";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import ActivityDetailModal from "@/find/ActivityDetailModal";
import { useGeocoding } from "@/hooks/useGeocoding";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDeleteActivity, useUpdateActivity } from '@/hooks/useActivities';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { navigateToActivityChat } from "@/lib/utils";

function isVenueObject(venue: ActivityVenue): venue is { _id: string; name: string; address: string; location?: { latitude: number; longitude: number } } {
  return typeof venue === "object" && venue !== null && "_id" in venue;
}

function isSportTypeObject(sportType: ActivitySportType): sportType is { _id: string; sportName: string } {
  return typeof sportType === "object" && sportType !== null && "_id" in sportType;
}

interface ProfileGameCardProps {
  game: IActivity;
  type: string;
}

function adaptGameForModal (game: IActivity, venue?: any, sportType?: any): any{
  return {
    ...game,
    venueDetails: isVenueObject(game.venue) 
      ? game.venue 
      : venue,
    sportTypeDetails: isSportTypeObject(game.sportType)
      ? game.sportType
      : { sportName: sportType?.sportName || "Sport" }
  };
}

export default function ProfileGameCard({ game, type }: ProfileGameCardProps) {
  const sportTypeId = isSportTypeObject(game.sportType) ? game.sportType._id : game.sportType;
  const { data: sportType } = useGetSportTypeById(typeof game.sportType === 'string' ? sportTypeId : undefined);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [ShowLeaveConfirm, setShowLeaveConfirm] = useState(false);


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

  const { user } = useAuth();
  const leaveActivity = useLeaveActivity();
  const [isLeaving, setIsLeaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const updateActivity = useUpdateActivity();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const deleteActivity = useDeleteActivity();


const handleHostDetails = () => {
  navigate('/host-details', { 
    state: { 
      activity: game,
      venue: venue,
      sportType: sportType
    } 
  });
}

  const handleJoinDetails = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsModalOpen(true);
  };

  const handleDeleteFromProfile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowDeleteConfirm(true);
  };

  const handleLeaveConfirmation = () => {
    setShowLeaveConfirm(true)
  }

  const handleCancelConfirmation = () => {
    setShowCancelConfirm(true);
  };

  const handleLeave = async () => {
    if (!user?._id) {
      return;
    }

    try {
      setIsLeaving(true);
      await leaveActivity.mutateAsync({
        userId: user._id,
        activityId: game._id,
      });
      toast.success(`You have left a game!`);

    } catch (error) {
      console.error("Failed to leave game:", error);
      toast.error(`Failed to leave a game!`);
    } finally {
      setIsLeaving(false);
    }
  };

const handleCancel = async () => {
  if (!game._id) return;

  try { 
    setIsDeleting(true);
    await updateActivity.mutateAsync({
      id: game._id,
      activity: {
        ...game,
        status: "CANCELLED"
      }
    });

    setShowCancelConfirm(false);
    
    toast.success(`Game has been cancelled successfully`);
    navigate('/profile'); 
  } catch (e) {
    console.error("Error cancelling game", e);
    toast.error("Failed to cancel the game!");
  } finally {
    setIsDeleting(false);
  }
  };

  const handleDelete = async () => {
    if (!user?._id || !game._id) {
      return;
    }

    try {
      setIsDeleting(true);
      await deleteActivity.mutateAsync(
       game._id
      );
      toast.success("Game removed from your profile");
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error("Failed to remove game from profile:", error);
      toast.error("Failed to remove game from your profile");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleOpenChat = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click action
    if (game._id) {
      navigateToActivityChat(navigate, game._id);
    }
  };

  const { reverseGeocode, isGeocoding } = useGeocoding();
  const [fullAddress, setFullAddress] = useState<string>("");

  useEffect(() => {
    // Check if venue has location data
    const venueLocation = isVenueObject(game.venue) 
      ? game.venue.location 
      : venue?.location;
      
    if (venueLocation) {
      const getAddress = async () => {
        try {
          const lat = venueLocation.latitude;
          const lng = venueLocation.longitude;

          if (lat && lng) {
            const result = await reverseGeocode(lat, lng);
            if (result) {
              setFullAddress(
                result.full_address ||
                result.display_name ||
                "Address not found"
              );
            } else {
              setFullAddress("Address not available");
            }
          } else {
            setFullAddress("Coordinates not available");
          }
        } catch (error) {
          console.error("Error getting address:", error);
          setFullAddress("Address not available");
        }
      };

      getAddress();
    }
  }, [game.venue, venue, reverseGeocode]);
  
  return (
    <>
    <Card className="h-full hover:shadow-md transition-shadow flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="space-y-1 flex-grow">
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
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

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Menu className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-48" align="end">
                    <DropdownMenuItem onClick={handleOpenChat}>
                      <MessageCircleMore className="mr-2 h-4 w-4" />
                      Open Chat
                    </DropdownMenuItem>
                    
                    {game.status === "UPCOMING" && type === "joined" && (
                      <DropdownMenuItem 
                        className="text-red-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLeaveConfirmation();
                        }}
                      >
                        <LogOut className="mr-2 h-4 w-4 text-red-600" />
                        Leave Game
                      </DropdownMenuItem>
                    )}
                    
                      {game.status === "UPCOMING" && type === "host" && (                      <DropdownMenuItem 
                        className="text-red-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCancelConfirmation();
                        }}
                      >
                        <Ban className="mr-2 h-4 w-4 text-red-600" />
                        Cancel Game
                      </DropdownMenuItem>
                    )}
                    
                    {(game.status === "COMPLETED" || game.status === "CANCELLED") && (
                      <DropdownMenuItem 
                        className="text-red-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteFromProfile(e);
                        }}
                      >
                        <Trash className="mr-2 h-4 w-4 text-red-600" />
                        Remove from Profile
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <CardTitle className="text-base font-semibold">
              {game.title}
            </CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col flex-grow">
        <div className="text-xs text-muted-foreground space-y-1 mb-auto">
          <div className="flex items-center gap-2">
            <Calendar className="w-3 h-3" />
            <span>{gameData.date}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3 h-3" />
            <span>{gameData.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3 h-3 min-w-[12px]" />
            <div className="overflow-hidden">
              <div className="text-xs text-gray-500 truncate max-w-[200px]">
                {isGeocoding ? "Loading address..." : fullAddress}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-3 h-3" />
            <span>{gameData.players} players joined</span>
          </div>
        </div>

        <div className="flex justify-end items-center pt-4 mt-auto">
          {type === "joined" ? (
            <Button
              variant="outline"
              onClick={handleJoinDetails}
            >
              Details
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={handleHostDetails}
            >
              Details
            </Button>
          )}
        </div>
      </CardContent>
    </Card>

    <ActivityDetailModal
            activity={adaptGameForModal(game, venue, sportType)}
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
          />
          
      {/* Cancel Game Confirmation Dialog */}
  <Dialog open={showCancelConfirm} onOpenChange={setShowCancelConfirm}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Cancel Game</DialogTitle>
        <DialogDescription>
          Are you sure you want to cancel this game? This action cannot be undone.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter className="gap-2 sm:gap-2">
        <Button 
          variant="outline" 
          onClick={() => setShowCancelConfirm(false)}
        >
          Keep Game Active
        </Button>
        <Button 
          variant="destructive" 
          className="bg-red-50 hover:bg-red-100 text-red-600 border-red-200"
          onClick={handleCancel}
          disabled={isDeleting}
        >
          {isDeleting ? "Cancelling..." : "Yes, Cancel Game"}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>

        {/* Leave Game Confirmation Dialog */}
  <Dialog open={ShowLeaveConfirm} onOpenChange={setShowLeaveConfirm}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Leave Game</DialogTitle>
        <DialogDescription>
          Are you sure you want to leave this game?
        </DialogDescription>
      </DialogHeader>
      <DialogFooter className="gap-2 sm:gap-2">
        <Button 
          variant="outline" 
          onClick={() => setShowLeaveConfirm(false)}
        >
          Stay in this game
        </Button>
        <Button 
          variant="destructive" 
          className="bg-red-50 hover:bg-red-100 text-red-600 border-red-200"
          onClick={handleLeave}
          disabled={isLeaving}
        >
          {isDeleting ? "Leaving..." : "Yes, Leave Game"}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>

  <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Remove Game</DialogTitle>
      <DialogDescription>
        Are you sure you want to remove this game from your profile? This action cannot be undone.
      </DialogDescription>
    </DialogHeader>
    <DialogFooter className="gap-2 sm:gap-2">
      <Button 
        variant="outline" 
        onClick={() => setShowDeleteConfirm(false)}
      >
        Cancel
      </Button>
      <Button 
        variant="destructive" 
        className="bg-red-50 hover:bg-red-100 text-red-600 border-red-200"
        onClick={handleDelete}
        disabled={isDeleting}
      >
        {isDeleting ? "Removing..." : "Remove Game"}
      </Button>
    </DialogFooter>
  </DialogContent>
  </Dialog>
    </>
    
  );
}
