import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import ChatMessageHeader from "./ChatMessageHeader";
import ChatMessageInput from "./ChatMessageInput";
import type { IChatMessage } from "@/services/chat.service";
import { useAuth } from "@/hooks/useAuth";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEffect, useRef } from "react";

interface ChatMessageProps {
  activityId: string;
  activityTitle: string;
  memberCount: number;
  messages: IChatMessage[];
  onSendMessage: (message: string) => void;
  isConnected: boolean;
  isLoading: boolean;
}

function MessageBubble({ 
  message, 
  isOwn 
}: { 
  message: IChatMessage; 
  isOwn: boolean;
}) {
  const formatTime = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className={`flex gap-3 ${isOwn ? "flex-row-reverse" : ""}`}>
      <Avatar className="w-8 h-8">
        <AvatarFallback className="text-xs">
          {message.senderId.name.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className={`flex flex-col ${isOwn ? "items-end" : "items-start"}`}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium text-gray-900">
            {isOwn ? "You" : message.senderId.name}
          </span>
          <span className="text-xs text-gray-500">
            {formatTime(message.timestamp)}
          </span>
        </div>
        <div
          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
            isOwn 
              ? "bg-primary text-white" 
              : "bg-gray-100 text-gray-900"
          }`}
        >
          <p className="text-sm break-words">{message.message}</p>
        </div>
      </div>
    </div>
  );
}

export default function ChatMessage({
  activityId,
  activityTitle,
  memberCount,
  messages,
  onSendMessage,
  isConnected,
  isLoading,
}: ChatMessageProps) {
  const { user } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="text-gray-500">Loading chat...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <ChatMessageHeader 
        activityTitle={activityTitle}
        memberCount={memberCount}
        isConnected={isConnected}
      />
      
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((message) => (
              <MessageBubble
                key={message._id}
                message={message}
                isOwn={message.senderId._id === user?._id}
              />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>
      
      <ChatMessageInput 
        onSendMessage={onSendMessage}
        disabled={!isConnected}
      />
    </div>
  );
}