import { useLocation, Navigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, MapPin, Navigation, ArrowLeft, Edit, Ban, MessageCircleMore } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getSportColor, getStatusColor } from "@/constants";
import { useGeocoding } from "@/hooks/useGeocoding";
import { useState, useEffect } from "react";
import { useGetJoinedUsers, useLeaveActivity } from "@/hooks/useUserActivity";
import Map from "react-map-gl/mapbox";
import { Marker } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from '@/components/ui/scroll-area';
import { getInitials } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUpdateActivity } from '@/hooks/useActivities';
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2 } from "lucide-react";
import EditGameModal from "@/common/profile/EditGameModal";
import type { IActivity } from '@/services/activity.service';
import { navigateToActivityChat } from "@/lib/utils";

export default function HostDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const { activity, venue, sportType } = location.state || {};
  const { reverseGeocode, isGeocoding } = useGeocoding();
  const [fullAddress, setFullAddress] = useState<string>("");
  const { data: joinedUsers } = useGetJoinedUsers(activity?._id);
  const leaveActivity = useLeaveActivity(); // For kicking players
  const [processingUser, setProcessingUser] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [playerToKick, setPlayerToKick] = useState<{id: string, name: string} | null>(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const updateActivity = useUpdateActivity();
  const [selectedPlayers, setSelectedPlayers] = useState<string[]>([]);
  const [playersToDelete, setPlayersToDelete] = useState<{ids: string[]} | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const togglePlayerSelection = (playerId: string) => {
    setSelectedPlayers(prev => 
      prev.includes(playerId)
        ? prev.filter(id => id !== playerId)
        : [...prev, playerId]
    );
  };

  const handleBulkDelete = () => {
    if (selectedPlayers.length === 0) return;
    setPlayersToDelete({ ids: selectedPlayers });
  };

  const confirmBulkDelete = async () => {
  if (!playersToDelete?.ids.length || !activity?._id) return;
  
  try {
    setIsDeleting(true);
    // Process each player removal in sequence
    for (const playerId of playersToDelete.ids) {
      await leaveActivity.mutateAsync({
        userId: playerId,
        activityId: activity._id,
      });
    }
    toast.success(`${playersToDelete.ids.length} players have been removed from the game`);
    setSelectedPlayers([]);
  } catch (error) {
    console.error("Failed to remove players:", error);
    toast.error("Failed to remove some players from the game");
  } finally {
    setIsDeleting(false);
    setPlayersToDelete(null);
  }
  };

  if (!activity) {
    return <Navigate to="/profile" replace />;
  }

  const handleOpenChat = () => {
    if (activity?._id) {
      navigateToActivityChat(navigate, activity._id);
    }
  };
  
  const gameData = {
    sport: typeof activity.sportType === 'string' ? sportType?.sportName : activity.sportType.sportName,
    date: new Date(activity.date).toLocaleDateString(),
    time: new Date(activity.date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
  
  // Get venue location for the map
  const venueLocation = typeof activity.venue === 'object' && activity.venue?.location 
    ? activity.venue.location 
    : venue?.location;
  
  // Get the full address using geocoding
  useEffect(() => {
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
            }
          }
        } catch (error) {
          console.error("Error getting address:", error);
          setFullAddress("Address not available");
        }
      };

      getAddress();
    }
  }, [activity, venue, reverseGeocode]);

const handleKickPlayer = async () => {
  if (!playerToKick || !activity?._id) {
    return;
  }
  
  try {
    setProcessingUser(playerToKick.id);
    await leaveActivity.mutateAsync({
      userId: playerToKick.id,
      activityId: activity._id,
    });
    toast.success(`${playerToKick.name} has been removed from the game`);
    } catch (error) {
    console.error("Failed to remove player:", error);
    toast.error(`Failed to remove ${playerToKick.name} from the game`);
  } finally {
    setProcessingUser(null);
    setPlayerToKick(null); // Close the dialog
  }
  };

  const handleCancelConfirmation = () => {
    setShowCancelConfirm(true);
  };

  const handleCancel = async () => {
  if (!activity._id) return;

  try { 
    setIsDeleting(true);
    await updateActivity.mutateAsync({
      id: activity._id,
      activity: {
        ...activity,
        status: "cancelled"
      }
    });
    
    toast.success(`Game has been cancelled successfully`);
    navigate('/profile'); 
  } catch (e) {
    console.error("Error cancelling game", e);
    toast.error("Failed to cancel the game!");
  } finally {
    setIsDeleting(false);
  }
  };

  const handleEditButtonClick = () => {
  setShowEditModal(true);
  };

  const handleActivityUpdated = (updatedActivity: IActivity) => {
  // Update local state with the new activity data
  activity.title = updatedActivity.title;
  activity.description = updatedActivity.description;
  activity.date = updatedActivity.date;
  activity.maxPlayers = updatedActivity.maxPlayers;
  
  // Update game data
  gameData.date = new Date(updatedActivity.date).toLocaleDateString();
  gameData.time = new Date(updatedActivity.date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  };
  
  return (
    <>
    <div className="container mx-auto py-8">
      <Button 
        variant="outline" 
        className="mb-6 flex items-center gap-2"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Profile
      </Button>
      
      {/* Full-width Map Section */}
      <div className="w-full h-64 sm:h-80 rounded-lg overflow-hidden border mb-6">
        {venueLocation ? (
          <Map
            mapboxAccessToken={import.meta.env.VITE_MAPBOX_ACCESS_TOKEN}
            initialViewState={{
              longitude: venueLocation.longitude,
              latitude: venueLocation.latitude,
              zoom: 14
            }}
            style={{ width: '100%', height: '100%' }}
            mapStyle="mapbox://styles/mapbox/streets-v12"
          >
            <Marker
              longitude={venueLocation.longitude}
              latitude={venueLocation.latitude}
              anchor="bottom"
            >
              <div className="text-primary">
                <div className="relative">
                  <MapPin className="w-8 h-8" />
                  <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-white rounded-full" />
                </div>
              </div>
            </Marker>
          </Map>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100">
            <p className="text-gray-500">Location not available</p>
          </div>
        )}
      </div>
      
      {/* Game details and players info card */}
      <div className="grid grid-cols-1 lg:grid-cols-6 gap-8">
      <Card className="w-full shadow-sm lg:col-span-4">
        <CardHeader>
            <div>
              <div className='flex gap-2'>
              <CardTitle className="text-2xl pb-4">{activity.title}</CardTitle>
                  <Button 
                    variant="ghost" 
                    size={'sm'}
                    onClick={handleOpenChat}
                  ><MessageCircleMore/></Button>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={getSportColor(gameData.sport)}>
                  {gameData.sport}
                </Badge>
                <Badge className={getStatusColor(activity.status)}>
                  {activity.status}
                </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div>
            <h3 className="font-semibold text-lg mb-2">Description</h3>
            <p className="text-gray-700">
              {activity.description || "No description provided."}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* Left side: Game Details */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Game Details</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">{gameData.date}</p>
                    <p className="text-sm text-gray-600">Date</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">{gameData.time}</p>
                    <p className="text-sm text-gray-600">Time</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">
                      {typeof activity.venue === 'object' ? activity.venue.name : venue?.name || "Venue not specified"}
                    </p>
                    <p className="text-sm text-gray-600">
                      {isGeocoding ? "Loading address..." : fullAddress}
                    </p>
                    <Button
                      size="sm"
                      className="mt-2"
                      onClick={() => {
                        if (venueLocation) {
                          window.open(
                            `https://www.google.com/maps/dir/?api=1&destination=${venueLocation.latitude},${venueLocation.longitude}`,
                            "_blank"
                          );
                        }
                      }}
                    >
                      <Navigation className="w-4 h-4" />
                      Get Directions
                    </Button>
                  </div>
                </div>
              </div>
            </div>           
          </div>
        </CardContent>
      </Card>
      <div className="lg:col-span-2">
          {/* Players Section */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                  <div className="flex items-center gap-2 justify-between">
                    <CardTitle className="text-lg">Players</CardTitle>
                    <div className='flex gap-2'>
                      {selectedPlayers.length > 0 && (
                        <Button
                          variant="destructive" 
                          size="sm"
                          onClick={handleBulkDelete}
                          className="flex-1 w-full justify-start bg-red-50 hover:bg-red-100 text-red-600 border-red-200" 
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete Selected
                        </Button>
                      )}
                    <Badge variant="outline" className='flex justify-end h-8'>
                      {joinedUsers?.length || 0} / {activity.maxPlayers}
                    </Badge>
                    </div>
                  </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[310px]">
                  <div className="space-y-3 pr-3">
                    {joinedUsers && joinedUsers.length > 0 ? (
                      joinedUsers.map((user) => {
                        // Check if user object is properly populated
                        const userData = typeof user.userId === 'object' ? user.userId as { _id: string; name: string } : null;
                        if (!userData) return null;
                        
                        const isHost = userData._id === (typeof activity.hostId === 'object' ? activity.hostId._id : activity.hostId);
                        
                        return (
                          <div 
                            key={userData._id} 
                            className="flex items-center justify-between p-3 rounded-md bg-gray-50 hover:bg-gray-100 transition-colors"
                          >
                            <div className="flex items-center">
                              <div className="w-6 flex items-center justify-center">
                                {!isHost && (
                                  <Checkbox
                                    checked={selectedPlayers.includes(userData._id)}
                                    onCheckedChange={() => togglePlayerSelection(userData._id)}
                                    className="data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                                  />
                                )}
                              </div>
                              <Avatar className="h-8 w-8 ml-3">
                                <AvatarFallback className="text-md font-bold bg-primary text-white border border-primary">
                                  {getInitials(userData.name)}
                                </AvatarFallback>
                              </Avatar>
                              <p className="font-medium ml-3">{userData.name}</p>
                            </div>
                            {/* Host badge or remove button */}
                            {isHost && (
                              <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">HOST</Badge>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        No players have joined yet
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

              {/* Game Actions */}
              <div className="mt-6">
                <div className="flex gap-2">
                  <Button 
                    variant="default" 
                    className="flex-1 w-full justify-start"
                    onClick={handleEditButtonClick}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Game Details
                  </Button>
                  { activity.status === "upcoming" && (
                  <Button 
                    variant="destructive" 
                    className="flex-1 w-full justify-start bg-red-50 hover:bg-red-100 text-red-600 border-red-200" 
                    onClick={handleCancelConfirmation} 
                    disabled={isDeleting}
                  >
                    <Ban />
                    Cancel Game
                  </Button>
                  )
                  }

                </div>
              </div>
            </div>
        </div>
      </div>
    </div>
    {/* Kick Player Confirmation Dialog */}
  <Dialog open={!!playerToKick} onOpenChange={(open) => !open && setPlayerToKick(null)}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Remove Player</DialogTitle>
      <DialogDescription>
        Are you sure you want to remove <span className="font-semibold">{playerToKick?.name}</span> from this game?
      </DialogDescription>
    </DialogHeader>
    <DialogFooter className="gap-2 sm:gap-2">
      <Button 
        variant="outline" 
        onClick={() => setPlayerToKick(null)}
      >
        Cancel
      </Button>
      <Button 
        variant="destructive" 
        className=" bg-red-50 hover:bg-red-100 text-red-600 border-red-200"
        onClick={handleKickPlayer}
        disabled={processingUser === playerToKick?.id}
      >
        {processingUser === playerToKick?.id ? "Removing..." : "Remove Player"}
      </Button>
    </DialogFooter>
  </DialogContent>
  </Dialog>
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

  {/* Bulk Delete Confirmation Dialog */}
<Dialog open={!!playersToDelete} onOpenChange={(open) => !open && setPlayersToDelete(null)}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Remove Multiple Players</DialogTitle>
      <DialogDescription>
        Are you sure you want to remove {playersToDelete?.ids.length} selected players from this game?
      </DialogDescription>
    </DialogHeader>
    <DialogFooter className="gap-2 sm:gap-2">
      <Button 
        variant="outline" 
        onClick={() => setPlayersToDelete(null)}
      >
        Cancel
      </Button>
      <Button 
        variant="destructive" 
        className="bg-red-50 hover:bg-red-100 text-red-600 border-red-200"
        onClick={confirmBulkDelete}
        disabled={isDeleting}
      >
        {isDeleting ? "Removing..." : "Remove Selected Players"}
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>

<EditGameModal
  activity={activity}
  isOpen={showEditModal}
  onClose={() => setShowEditModal(false)}
  onUpdate={handleActivityUpdated}
/>
  </>
  );
}