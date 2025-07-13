import { useState, useEffect } from "react";
import ChatMessage from "@/common/chat/ChatMessage";
import ChatSidebar from "@/common/chat/ChatSidebar";
import ProtectedPageWrapper from "@/components/ui/page-wrapper";
import { useAuth } from "@/hooks/useAuth";
import { useGetJoinedActivities } from "@/hooks/useUserActivity";
import { useActivityChat } from "@/hooks/useChat";
import { useEnrichedActivities } from "@/hooks/useEnrichedActivities";
import { chatService } from "@/services/chat.service";
import { useQuery } from "@tanstack/react-query";
import type { IActivity } from "@/services/activity.service";
import sportIcons from "@/constants/sportIcons";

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

export default function Chat() {
  const { user } = useAuth();
  const { data: joinedActivities = [] } = useGetJoinedActivities(user?._id);
  
  // Convert joined activities to enriched activities
  const activitiesData = joinedActivities
    .map(ua => (typeof ua.activityId === 'object' ? ua.activityId : null))
    .filter((a): a is IActivity => a !== null);
  
  const { activities } = useEnrichedActivities(activitiesData);
  const [selectedActivity, setSelectedActivity] = useState<any>(null);

  // function to get sport icon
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
    staleTime: 1000 * 30, // 30 seconds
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
    if (activities.length > 0 && !selectedActivity) {
      setSelectedActivity(activities[0]);
    }
  }, [activities, selectedActivity]);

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
    
    // Get sport type name
    const sportType = typeof activity.sportType === 'object' 
      ? activity.sportType.sportName 
      : activity.sportType;

    return {
      id: activity._id!,
      name: activity.title,
      members: memberCount,
      lastMessage: latestMessage?.message || "No messages yet",
      time: latestMessage ? formatTime(latestMessage.timestamp) : "",
      unread: 0, // TODO: Implement unread count
      icon: getSportIcon(sportType), // Use actual sport icon
      color: "bg-gray-100", // Keep the background color
      activity: activity,
      sportType: sportType, // Add sport type for reference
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
              Join an activity to start a chat with other participants.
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
            if (activity) setSelectedActivity(activity);
          }}
        />
        {selectedActivity && (
          <ChatMessage
            activityId={selectedActivity._id}
            activityTitle={selectedActivity.title}
            activitySportType={
              typeof selectedActivity.sportType === 'object' 
                ? selectedActivity.sportType.sportName 
                : selectedActivity.sportType
            }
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