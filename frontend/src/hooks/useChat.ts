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
    retry: 3,
    retryDelay: 1000,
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
    let joinTimeout: NodeJS.Timeout;
    
    const handleConnect = () => {
      setIsConnected(true);
      if (activityId && user?._id) {
        // Add retry logic for joining
        const attemptJoin = (retries = 3) => {
          try {
            if (typeof activityId === "string" && typeof user._id === "string") {
              socketService.joinActivity(activityId, user._id);
            } else {
              console.warn("Cannot join activity: activityId or user._id is not a string", { activityId, userId: user._id });
              return;
            }
            joinTimeout = setTimeout(() => {
              if (retries > 0) {
                console.log(`Retrying join activity... (${retries} attempts left)`);
                attemptJoin(retries - 1);
              }
            }, 2000);
          } catch (error) {
            console.error("Failed to join activity:", error);
          }
        };
        attemptJoin();
      }
    };

    const handleDisconnect = () => {
      setIsConnected(false);
      if (joinTimeout) clearTimeout(joinTimeout);
    };

    const handleNewMessage = (message: IChatMessage) => {
      console.log("New message received:", message);
      
      // Validate message before processing
      if (!message || !message.activityId) {
        console.warn("Invalid message received:", message);
        return;
      }
      
      // Only update local messages if it's for the current activity
      if (message.activityId === activityId) {
        setMessages(prev => {
          // Check for duplicate messages
          const isDuplicate = prev.some(msg => msg._id === message._id);
          if (isDuplicate) {
            console.log("Duplicate message ignored:", message._id);
            return prev;
          }
          return [...prev, message];
        });
        
        // Update React Query cache for this activity's messages
        queryClient.setQueryData(
          ["chat", "messages", activityId],
          (oldData: IChatMessage[] | undefined) => {
            if (!oldData) return [message];
            // Check for duplicates in cache too
            const isDuplicate = oldData.some(msg => msg._id === message._id);
            return isDuplicate ? oldData : [...oldData, message];
          }
        );
      }

      // Always update sidebar for any activity the user is part of
      queryClient.setQueryData(
        ["chat", "latest-messages"],
        (oldData: Record<string, any> | undefined) => {
          return {
            ...oldData,
            [message.activityId]: message
          };
        }
      );

      // Invalidate to ensure sidebar updates
      queryClient.invalidateQueries({
        queryKey: ["chat", "latest-messages"],
        exact: false
      });
    };

    const handleUserJoined = (data: any) => {
      console.log("User joined chat:", data);
    };

    const handleError = (error: any) => {
      console.error("Chat error:", error);
      // Clear timeout on error
      if (joinTimeout) clearTimeout(joinTimeout);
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
      if (joinTimeout) clearTimeout(joinTimeout);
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
    
    if (!isConnected) {
      console.log("Cannot send message - not connected");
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
  }, [user?._id, activityId, isConnected]);

  return {
    messages,
    isLoading,
    isConnected,
    sendMessage,
  };
}

// Global chat listener for all activities
export function useGlobalChatListener() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!user?._id) return;

    const socket = socketService.connect();
    let joinAllTimeout: NodeJS.Timeout;

    const handleConnect = () => {
      // Add retry logic for joining all activities
      const attemptJoinAll = (retries = 3) => {
        try {
          if (user._id) {
            socketService.joinAllActivities(user._id);
          } else {
            console.warn("Cannot join all activities: user._id is undefined");
            return;
          }
          joinAllTimeout = setTimeout(() => {
            if (retries > 0) {
              console.log(`Retrying join all activities... (${retries} attempts left)`);
              attemptJoinAll(retries - 1);
            }
          }, 3000);
        } catch (error) {
          console.error("Failed to join all activities:", error);
        }
      };
      attemptJoinAll();
    };

    const handleGlobalMessage = (message: IChatMessage) => {
      console.log("Global message received for sidebar:", message);
      
      // Validate message
      if (!message || !message.activityId) {
        console.warn("Invalid global message received:", message);
        return;
      }
      
      // Update the latest messages cache for sidebar
      queryClient.setQueryData(
        ["chat", "latest-messages"],
        (oldData: Record<string, any> | undefined) => {
          return {
            ...oldData,
            [message.activityId]: message
          };
        }
      );

      // Invalidate to trigger re-render
      queryClient.invalidateQueries({
        queryKey: ["chat", "latest-messages"],
        exact: false
      });
    };

    const handleJoinedAllActivities = (data: any) => {
      console.log("✅ Successfully joined all activities:", data);
      if (joinAllTimeout) clearTimeout(joinAllTimeout);
    };

    const handleDisconnect = () => {
      if (joinAllTimeout) clearTimeout(joinAllTimeout);
    };

    if (socket.connected) {
      handleConnect();
    }

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("joined-all-activities", handleJoinedAllActivities);
    socketService.onNewMessage(handleGlobalMessage);

    return () => {
      if (joinAllTimeout) clearTimeout(joinAllTimeout);
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("joined-all-activities", handleJoinedAllActivities);
      socketService.off("new-message", handleGlobalMessage);
    };
  }, [user?._id, queryClient]);
}