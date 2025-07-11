import { io, Socket } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

class SocketService {
  private socket: Socket | null = null;

  //for error logs/handling
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect() {
    if (this.socket?.connected) {
      return this.socket;
    }

    if (this.socket) {
      this.socket.disconnect();
    }

    console.log("Attempting to connect to:", SOCKET_URL);

    this.socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"], // Allow fallback to polling
      timeout: 10000,
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: 1000,
    });

    this.socket.on("connect", () => {
      console.log("CONNECTED to server with ID:", this.socket?.id);
      this.reconnectAttempts = 0;
    });

    this.socket.on("disconnect", (reason) => {
      console.log("DISCONNECTED from server. Reason:", reason);
    });

    this.socket.on("connect_error", (error) => {
      console.error("ERROR, Connection error:", error.message);
      this.reconnectAttempts++;
      
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error("Max reconnection attempts reached. Please check if the server is running.");
      }
    });

    this.socket.on("error", (error) => {
      console.error("ERROR, Socket error:", error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getSocket() {
    return this.socket;
  }

  isConnected() {
    return this.socket?.connected || false;
  }

  // Join activity chat room
  joinActivity(activityId: string, userId: string) {
    if (this.socket?.connected) {
      console.log(`🔗 Joining activity ${activityId} as user ${userId}`);
      this.socket.emit("join-activity", { activityId, userId });
    } else {
      console.warn("Cannot join activity - socket not connected");
    }
  }

  // Leave activity chat room
  leaveActivity(activityId: string, userId: string) {
    if (this.socket?.connected) {
      console.log(`Leaving activity ${activityId} as user ${userId}`);
      this.socket.emit("leave-activity", { activityId, userId });
    }
  }

  // Send message
  sendMessage(activityId: string, senderId: string, message: string) {
    if (this.socket?.connected) {
      console.log(`Sending message to activity ${activityId}:`, message);
      this.socket.emit("send-message", { activityId, senderId, message });
    } else {
      console.warn("Cannot send message - socket not connected");
    }
  }

  // Listen for new messages
  onNewMessage(callback: (message: any) => void) {
    if (this.socket) {
      this.socket.on("new-message", callback);
    }
  }

  // Listen for user join events
  onUserJoined(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on("user-joined", callback);
    }
  }

  // Remove listeners
  off(event: string) {
    if (this.socket) {
      this.socket.off(event);
    }
  }
}

export const socketService = new SocketService();