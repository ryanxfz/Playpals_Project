import { useState, useEffect, useRef } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Users } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import ChatMembersList from "./ChatMembersList";
import sportIcons from "@/constants/sportIcons";

interface Message {
  _id: string;
  activityId: string;
  senderId: {
    _id: string;
    name: string;
    email: string;
  };
  message: string;
  timestamp: Date;
  messageType: string;
}

interface ChatMessageProps {
  activityId: string;
  activityTitle: string;
  activitySportType: string; // Add sport type prop
  memberCount: number;
  hostId?: string;
  messages: Message[];
  onSendMessage: (message: string) => void;
  isConnected: boolean;
  isLoading: boolean;
}

// Helper function for date time
const formatTime = (timestamp: Date | string) => {
  const date = new Date(timestamp);
  const now = new Date();
  
  //check if today
  const isToday = date.toDateString() === now.toDateString();
  
  //check if yesterday
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();
  
  //time
  const timeString = date.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });
  //date
  const dateString = date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
  
  if (isToday) {
    return `Today ${timeString}`;
  } else if (isYesterday) {
    return `Yesterday ${timeString}`;
  } else {
    return `${dateString} ${timeString}`;
  }
};

// Helper function to get user initials
const getInitials = (name: string) => {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export default function ChatMessage({
  activityId,
  activityTitle,
  activitySportType,
  memberCount,
  hostId,
  messages,
  onSendMessage,
  isConnected,
  isLoading
}: ChatMessageProps) {
  const { user } = useAuth();
  const [messageInput, setMessageInput] = useState("");
  const [showMembersList, setShowMembersList] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Get sport icon based on sport type
  const getSportIcon = (sportType: string) => {
    return sportIcons[sportType] || sportIcons["General"];
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages]);

  const handleSendMessage = () => {
    if (messageInput.trim() && isConnected) {
      onSendMessage(messageInput.trim());
      setMessageInput("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-1 h-full">
      {/* Main Chat Area */}
      <div className="flex flex-1 flex-col h-full">
        {/* Header - Fixed height */}
        <div className="bg-white border-b border-gray-200 p-4 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center border-2 border-gray-200"
                style={{
                  backgroundImage: `url(${getSportIcon(activitySportType)})`,
                  backgroundSize: '70%',
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'center'
                }}
                title={`${activitySportType} Chat`}
              />
              <div>
                <h1 className="font-semibold text-gray-900">
                  {activityTitle}
                </h1>
                <div className="flex items-center gap-2">
                  <p className="text-sm text-gray-600">
                    {memberCount} members • {isConnected ? 'Connected' : 'Disconnected'}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowMembersList(!showMembersList)}
                    className={`h-6 px-2 py-1 text-xs ${showMembersList ? 'bg-gray-100' : ''}`}
                  >
                    <Users className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Messages Area - Scrollable with fixed height */}
        <div className="flex-1 overflow-hidden">
          <ScrollArea ref={scrollAreaRef} className="h-full">
            <div className="p-4 space-y-4">
              {isLoading ? (
                <div className="text-center py-8 text-gray-500">
                  Loading messages...
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No messages yet. Start the conversation!
                </div>
              ) : (
                messages.map((message) => {
                  const isOwn = message.senderId._id === user?._id;
                  
                  return (
                    <div
                      key={message._id}
                      className={`flex gap-3 ${isOwn ? "flex-row-reverse" : ""}`}
                    >
                      <Avatar className="w-8 h-8 flex-shrink-0">
                        <AvatarFallback className="text-xs">
                          {getInitials(message.senderId.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className={`flex flex-col max-w-[70%] ${isOwn ? "items-end" : "items-start"}`}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-gray-900">
                            {isOwn ? "You" : message.senderId.name}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatTime(message.timestamp)}
                          </span>
                        </div>
                        <div
                          className={`px-4 py-2 rounded-2xl break-words ${
                            isOwn
                              ? "bg-primary text-white"
                              : "bg-gray-100 text-gray-900"
                          }`}
                        >
                          <p className="text-sm">{message.message}</p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Message Input - Fixed height at bottom */}
        <div className="bg-white border-t border-gray-200 p-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <Input
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="flex-1"
              disabled={!isConnected}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!messageInput.trim() || !isConnected}
              size="sm"
              className="bg-primary text-white hover:bg-primary/90"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Members List Sidebar */}
      {showMembersList && (
        <ChatMembersList
          activityId={activityId}
          hostId={hostId || ""}
          isOpen={showMembersList}
          onClose={() => setShowMembersList(false)}
        />
      )}
    </div>
  );
}