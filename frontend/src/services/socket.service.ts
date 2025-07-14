import { io, Socket } from "socket.io-client";

class SocketService {
  private socket: Socket | null = null;

  connect(): Socket {
    if (this.socket && this.socket.connected) {
      return this.socket;
    }

    this.socket = io("http://localhost:3000", {
      transports: ["websocket"],
    });

    return this.socket;
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // NEW: Join all activities the user is part of
  joinAllActivities(userId: string): void {
    if (this.socket) {
      this.socket.emit("join-all-activities", { userId });
    }
  }

  joinActivity(activityId: string, userId: string): void {
    if (this.socket) {
      this.socket.emit("join-activity", { activityId, userId });
    }
  }

  leaveActivity(activityId: string, userId: string): void {
    if (this.socket) {
      this.socket.emit("leave-activity", { activityId, userId });
    }
  }

  sendMessage(activityId: string, senderId: string, message: string): void {
    if (this.socket) {
      this.socket.emit("send-message", { activityId, senderId, message });
    }
  }

  onNewMessage(callback: (message: any) => void): void {
    if (this.socket) {
      this.socket.on("new-message", callback);
    }
  }

  onUserJoined(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on("user-joined", callback);
    }
  }

  off(event: string, callback?: (data: any) => void): void {
    if (this.socket) {
      if (callback) {
        this.socket.off(event, callback);
      } else {
        this.socket.off(event);
      }
    }
  }
}

export const socketService = new SocketService();