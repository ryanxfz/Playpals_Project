const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export interface IChatMessage {
  _id: string;
  activityId: string;
  senderId: {
    _id: string;
    name: string;
    email: string;
  };
  message: string;
  timestamp: Date;
  messageType: "text" | "system";
}

class ChatService {
  // Get messages for an activity
  async getMessages(activityId: string, limit: number = 50, offset: number = 0): Promise<IChatMessage[]> {
    try {
      console.log(`Fetching messages for activity: ${activityId}`);
      const response = await fetch(
        `${API_BASE_URL}/api/chat/activity/${activityId}?limit=${limit}&offset=${offset}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const messages = await response.json();
      console.log(`SUCCESS, Fetched ${messages.length} messages for activity ${activityId}`);
      return messages;
    } catch (error) {
      console.error(`ERROR fetching messages for activity ${activityId}:`, error);
      return []; // Return empty array instead of throwing
    }
  }

  // Get latest message for an activity
  async getLatestMessage(activityId: string): Promise<IChatMessage | null> {
    try {
      console.log(`Fetching latest message for activity: ${activityId}`);
      const response = await fetch(`${API_BASE_URL}/api/chat/activity/${activityId}/latest`);
      
      if (!response.ok) {
        if (response.status === 404) {
          console.log(`No messages found for activity ${activityId}`);
          return null;
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const message = await response.json();
      console.log(`SUCCESS, Latest message for activity ${activityId}:`, message?.message || "No message");
      return message;
    } catch (error) {
      console.error(`ERROR fetching latest message for activity ${activityId}:`, error);
      return null; // Return null instead of throwing
    }
  }
}

export const chatService = new ChatService();