import { useState, useEffect, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { socketService } from "@/services/socket.service";
import { chatService, type IChatMessage } from "@/services/chat.service";
import { useAuth } from "./useAuth";

export function useChatMessages(activityId: string) {
  return useQuery<IChatMessage[]>({
    queryKey: ["chat", "messages", activityId],
    queryFn: () => chatService.getMessages(activityId),
    enabled: !!activityId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useActivityChat(activityId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [messages, setMessages] = useState<IChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  const { data: initialMessages, isLoading } = useChatMessages(activityId);

  // Initialize messages when data is loaded
  useEffect(() => {
    if (initialMessages) {
      setMessages(initialMessages);
    }
  }, [initialMessages]);

  // Connect to socket and join activity
  useEffect(() => {
    if (!user?._id || !activityId) return;

    const socket = socketService.connect();
    
    const handleConnect = () => {
      setIsConnected(true);
      if (activityId && user?._id) {
        socketService.joinActivity(activityId, user._id);
      }
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleNewMessage = (message: IChatMessage) => {
      console.log("New message received:", message);
      setMessages(prev => [...prev, message]);
      
      // Update React Query cache for this activity's messages
      queryClient.setQueryData(
        ["chat", "messages", activityId],
        (oldData: IChatMessage[] | undefined) => {
          return oldData ? [...oldData, message] : [message];
        }
      );

      // Invalidate latest messages query to update sidebar, dk what this does but it works lmao
      queryClient.invalidateQueries({
        queryKey: ["chat", "latest-messages"]
      });

      // update latest message for activity
      queryClient.setQueryData(
        ["chat", "latest-messages", [activityId]],
        (oldData: Record<string, any> | undefined) => {
          return {
            ...oldData,
            [activityId]: message
          };
        }
      );
    };

    const handleUserJoined = (data: any) => {
      console.log("User joined chat:", data);
    };

    const handleError = (error: any) => {
      console.error("Chat error:", error);
    };

    if (socket.connected) {
      handleConnect();
    }

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socketService.onNewMessage(handleNewMessage);
    socketService.onUserJoined(handleUserJoined);
    socket.on("error", handleError);

    return () => {
      if (activityId && user?._id) {
        socketService.leaveActivity(activityId, user._id);
      }
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socketService.off("new-message");
      socketService.off("user-joined");
      socket.off("error", handleError);
    };
  }, [user?._id, activityId, queryClient]);

  const sendMessage = useCallback((message: string) => {
    if (!user?._id || !activityId || !message.trim()) {
      console.log("Cannot send message - missing data:", { 
        userId: user?._id, 
        activityId, 
        message 
      });
      return;
    }
    
    console.log("🔍 Frontend sending message with data:", { 
      activityId, 
      senderId: user._id, 
      message: message.trim(),
      userIdType: typeof user._id
    });
    
    try {
      socketService.sendMessage(activityId, user._id, message.trim());
    } catch (error) {
      console.error("Error sending message:", error);
    }
  }, [user?._id, activityId]);

  return {
    messages,
    isLoading,
    isConnected,
    sendMessage,
  };
}