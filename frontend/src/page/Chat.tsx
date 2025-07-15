import { useState, useEffect } from "react";
import ChatMessage from "@/common/chat/ChatMessage";
import ChatSidebar from "@/common/chat/ChatSidebar";
import ProtectedPageWrapper from "@/components/ui/page-wrapper";
import { useAuth } from "@/hooks/useAuth";
import { useGetJoinedActivities } from "@/hooks/useUserActivity";
import { useActivitiesByHost } from "@/hooks/useActivities";
import { useActivityChat, useGlobalChatListener } from "@/hooks/useChat";
import { useEnrichedActivities } from "@/hooks/useEnrichedActivities";
import { chatService } from "@/services/chat.service";
import { socketService } from "@/services/socket.service";
import { useQuery } from "@tanstack/react-query";
import type { IActivity } from "@/services/activity.service";
import sportIcons from "@/constants/sportIcons";
import { useLocation } from "react-router-dom";

const formatTime = (timestamp: Date) => {
  const now = new Date();
  const diff = now.getTime() - new Date(timestamp).getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 60) return `${minutes}m`;
  if (hours < 24) return `${hours}h`;
  return `${days}d`;
};

//helper function to extract sport type name
const getSportTypeName = (activity: IActivity): string => {
  console.log('Getting sport type for activity:', activity.title, 'Raw sportType:', activity.sportType);
  
  // Check if sportType is populated (object with sportName)
  if (typeof activity.sportType === 'object' && activity.sportType !== null) {
    if ('sportName' in activity.sportType && activity.sportType.sportName) {
      console.log('Found sportName in populated sportType:', activity.sportType.sportName);
      return activity.sportType.sportName;
    }
  }

  // // Check if activity has sportTypeDetails from enriched activities
  // if ('sportTypeDetails' in activity && activity.sportTypeDetails) {
  //   console.log('Found sportTypeDetails:', activity.sportTypeDetails.sportName);
  //   return activity.sportTypeDetails.sportName;
  // }

  // If it's a string ID, we need to ensure it gets enriched
  if (typeof activity.sportType === 'string') {
    console.warn('Sport type is still a string ID, enrichment may have failed:', activity.sportType);
    // Try to find it in the enriched data anyway
    const enrichedActivity = activity as any;
    if (enrichedActivity.sportTypeDetails?.sportName) {
      return enrichedActivity.sportTypeDetails.sportName;
    }
  }
  
  console.warn('Falling back to General for activity:', activity.title);
  return "General";
};

export default function Chat() {
  const { user } = useAuth();
  const location = useLocation();

  const selectedActivityIdFromNav = location.state?.selectedActivityId;

  // Use global chat listener for sidebar updates
  useGlobalChatListener();
  
  // Get both joined and hosted activities
  const { data: joinedActivities = [] } = useGetJoinedActivities(user?._id);
  const { data: hostedActivities = [] } = useActivitiesByHost(user?._id);
  
  // Convert joined activities to enriched activities
  const joinedActivitiesData = joinedActivities
    .map(ua => (typeof ua.activityId === 'object' ? ua.activityId : null))
    .filter((a): a is IActivity => a !== null);
  
  // Combine joined and hosted activities, removing duplicates
  const allActivitiesData = [...joinedActivitiesData];
  
  // Add hosted activities that aren't already in joined activities
  hostedActivities.forEach(hostedActivity => {
    const isAlreadyIncluded = allActivitiesData.some(
      activity => activity._id === hostedActivity._id
    );
    if (!isAlreadyIncluded) {
      allActivitiesData.push(hostedActivity);
    }
  });
  
  console.log('All activities before enrichment:', allActivitiesData.map(a => ({ 
    title: a.title, 
    sportType: a.sportType, 
    id: a._id 
  })));
  
  const { activities } = useEnrichedActivities(allActivitiesData);
  
  console.log('Activities after enrichment:', activities.map(a => ({ 
    title: a.title, 
    sportType: a.sportType, 
    sportTypeDetails: (a as any).sportTypeDetails,
    id: a._id 
  })));
  
  const [selectedActivity, setSelectedActivity] = useState<any>(null);

  // Join all activities when component mounts
  useEffect(() => {
    if (user?._id && activities.length > 0) {
      console.log('Joining all activities for user:', user._id);
      socketService.joinAllActivities(user._id);
    }
  }, [user?._id, activities]);

  const getSportIcon = (sportType: string) => {
    return sportIcons[sportType] || sportIcons["General"];
  };

  // Get latest messages for each activity for sidebar preview
  const { data: latestMessages = {} } = useQuery({
    queryKey: ["chat", "latest-messages", activities.map(a => a._id)],
    queryFn: async () => {
      const messages: Record<string, any> = {};
      await Promise.all(
        activities.map(async (activity) => {
          try {
            const latest = await chatService.getLatestMessage(activity._id!);
            messages[activity._id!] = latest;
          } catch (error) {
            console.error(`Error fetching latest message for ${activity._id}:`, error);
          }
        })
      );
      return messages;
    },
    enabled: activities.length > 0,
    staleTime: 1000 * 10, // Reduced to 10 seconds for faster updates
    refetchInterval: 1000 * 15, // Auto-refresh every 15 seconds as backup
  });

  const { data: memberCounts = {} } = useQuery({
    queryKey: ["chat", "member-counts", activities.map(a => a._id)],
    queryFn: async () => {
      const counts: Record<string, number> = {};
      await Promise.all(
        activities.map(async (activity) => {
          try {
            const response = await fetch(`/api/useractivity/activity/${activity._id}`);
            if (response.ok) {
              const joinedUsers = await response.json();
              counts[activity._id!] = joinedUsers.length;
            } else {
              counts[activity._id!] = 0;
            }
          } catch (error) {
            console.error(`Error fetching member count for ${activity._id}:`, error);
            counts[activity._id!] = 0;
          }
        })
      );
      return counts;
    },
    enabled: activities.length > 0,
    staleTime: 1000 * 60, // 1 minute
  });

  // Set default selected activity
  useEffect(() => {
      if (activities.length > 0) {
        if (selectedActivityIdFromNav) {
          const activityFromNav = activities.find(a => a._id === selectedActivityIdFromNav);
          if (activityFromNav) {
            setSelectedActivity(activityFromNav);
          } else {
            setSelectedActivity(activities[0]);
          }
        } else if (!selectedActivity) {
          setSelectedActivity(activities[0]);
        }
      }
    }, [activities, selectedActivityIdFromNav]);

  const {
    messages,
    isLoading,
    isConnected,
    sendMessage,
  } = useActivityChat(selectedActivity?._id || "");

  // Transform activities to chat groups format
  const chatGroups = activities.map(activity => {
    const latestMessage = latestMessages[activity._id!];
    const memberCount = memberCounts[activity._id!] || 0;
    
    // Get sport type name using the enhanced helper function
    const sportType = getSportTypeName(activity);
    
    // Check if user is the host of this activity
    const isHost = typeof activity.hostId === 'object' 
      ? activity.hostId._id === user?._id 
      : activity.hostId === user?._id;

    console.log(`Activity: ${activity.title}, IsHost: ${isHost}, SportType: ${sportType}, Icon: ${getSportIcon(sportType)}`);

    // Format last message
    let lastMessageText = "No messages yet";
    if (latestMessage) {
      if (latestMessage.senderId._id === user?._id) {
        lastMessageText = `You: ${latestMessage.message}`;
      } else {
        lastMessageText = `${latestMessage.senderId.name}: ${latestMessage.message}`;
      }
      
      if (lastMessageText.length > 40) {
        lastMessageText = lastMessageText.substring(0, 40) + "...";
      }
    }

    return {
      id: activity._id!,
      name: activity.title,
      members: memberCount,
      lastMessage: lastMessageText,
      time: latestMessage ? formatTime(latestMessage.timestamp) : "",
      unread: 0,
      icon: getSportIcon(sportType),
      color: "bg-gray-100",
      activity: activity,
      sportType: sportType,
      isHost: isHost,
    };
  });

  if (!user) {
    return (
      <ProtectedPageWrapper>
        <div className="h-[90vh] bg-gray-50 flex items-center justify-center">
          <div className="text-gray-500">Please log in to access chat</div>
        </div>
      </ProtectedPageWrapper>
    );
  }

  if (activities.length === 0) {
    return (
      <ProtectedPageWrapper>
        <div className="h-[90vh] bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              No Active Chats
            </h2>
            <p className="text-gray-600">
              Join or host an activity to start a chat with other participants.
            </p>
          </div>
        </div>
      </ProtectedPageWrapper>
    );
  }

  return (
    <ProtectedPageWrapper>
      <div className="h-[90vh] bg-gray-50 flex">
        <ChatSidebar
          groups={chatGroups}
          selectedGroup={chatGroups.find(g => g.id === selectedActivity?._id) || chatGroups[0]}
          onSelectGroup={(group) => {
            const activity = activities.find(a => a._id === group.id);
            if (activity) {
              // Always update the selected activity
              setSelectedActivity(activity);
              
              // Only clear navigation state when manually selecting
              if (selectedActivityIdFromNav) {
                console.log("Clearing navigation state after manual selection");
                window.history.replaceState({}, document.title);
              }
            }
          }}
        />
        {selectedActivity && (
          <ChatMessage
            activityId={selectedActivity._id}
            activityTitle={selectedActivity.title}
            activitySportType={getSportTypeName(selectedActivity)}
            memberCount={memberCounts[selectedActivity._id] || 0}
            hostId={typeof selectedActivity.hostId === 'object' ? selectedActivity.hostId._id : selectedActivity.hostId}
            messages={messages}
            onSendMessage={sendMessage}
            isConnected={isConnected}
            isLoading={isLoading}
          />
        )}
      </div>
    </ProtectedPageWrapper>
  );
}