import { Server, Socket } from "socket.io";
import { createMessage } from "./db/repository/chat.repository";
import { getAllJoinedUsers } from "./db/repository/useractivity.repository";

export function setupChatHandlers(io: Server) {
  io.on("connection", (socket: Socket) => {
    console.log("User connected:", socket.id);

    // Join activity chat room
    socket.on("join-activity", async (data: { activityId: string; userId: string }) => {
      try {
        const { activityId, userId } = data;
        
        console.log("🔍 Debug join-activity:", { activityId, userId });
        
        // Verify user is part of this activity
        const joinedUsers = await getAllJoinedUsers(activityId);
        
        const isUserJoined = joinedUsers.some((userActivity) => {
          // Extract the actual user ID from populated or non-populated field
          const dbUserId = typeof userActivity.userId === 'object' 
            ? (userActivity.userId as any)._id.toString()
            : (userActivity.userId as string | number).toString();
          
          return dbUserId === userId;
        });

        console.log("User can join:", isUserJoined);

        if (isUserJoined) {
          socket.join(`activity-${activityId}`);
          console.log(`User ${userId} joined activity chat ${activityId}`);
          
          // Notify others that user joined
          socket.to(`activity-${activityId}`).emit("user-joined", {
            message: "A user joined the chat",
            userId,
            timestamp: new Date(),
          });
        } else {
          console.log("User not authorized to join:", userId);
          socket.emit("error", { message: "Not authorized to join this chat" });
        }
      } catch (error) {
        console.error("Error joining activity:", error);
        socket.emit("error", { message: "Failed to join chat" });
      }
    });

    // Handle sending messages
    socket.on("send-message", async (data: {
      activityId: string;
      senderId: string;
      message: string;
    }) => {
      try {
        const { activityId, senderId, message } = data;

        console.log("Debug send-message:", { activityId, senderId, message });

        // Verify user is part of this activity
        const joinedUsers = await getAllJoinedUsers(activityId);

        console.log("All joined users for activity:", activityId);
        joinedUsers.forEach((userActivity, index) => {
          // Handle both populated and non-populated userId
          const userId = typeof userActivity.userId === 'object' 
            ? (userActivity.userId as any)._id 
            : userActivity.userId;
          console.log(`${index + 1}. UserID: "${userId.toString()}" (Original type: ${typeof userActivity.userId})`);
        });
        
        console.log("Sender ID:", senderId, "Type:", typeof senderId);

        const isUserJoined = joinedUsers.some((userActivity) => {
          // Extract the actual user ID from populated or non-populated field
          const dbUserId = typeof userActivity.userId === 'object' 
            ? (userActivity.userId as any)._id.toString()
            : (userActivity.userId as string | number).toString();
          
          const senderIdStr = senderId.toString().trim();
          const userIdStr = dbUserId.trim();
          
          console.log(`Comparing: "${userIdStr}" === "${senderIdStr}" → ${userIdStr === senderIdStr}`);
          return userIdStr === senderIdStr;
        });

        console.log("Final authorization result:", isUserJoined);

        if (!isUserJoined) {
          console.log("AUTHORIZATION FAILED for user:", senderId);
          console.log("Available user IDs:", joinedUsers.map(u => {
            const userId = typeof u.userId === 'object' 
              ? (u.userId as any)._id.toString()
              : (u.userId as string | number).toString();
            return userId;
          }));
          socket.emit("error", { message: "Not authorized to send messages" });
          return;
        }

        // Save message to database
        const savedMessage = await createMessage(activityId, senderId, message);
        
        // Populate sender info for the response
        await savedMessage.populate("senderId", "name email");

        console.log("Message saved successfully:", savedMessage._id);

        // Emit message to all users in the activity room
        io.to(`activity-${activityId}`).emit("new-message", {
          _id: savedMessage._id,
          activityId: savedMessage.activityId,
          senderId: savedMessage.senderId,
          message: savedMessage.message,
          timestamp: savedMessage.timestamp,
          messageType: savedMessage.messageType,
        });

        console.log("Message broadcasted to activity room");

      } catch (error) {
        console.error("Error sending message:", error);
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    // Leave activity chat room
    socket.on("leave-activity", (data: { activityId: string; userId: string }) => {
      const { activityId, userId } = data;
      socket.leave(`activity-${activityId}`);
      console.log(`User ${userId} left activity chat ${activityId}`);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });
}