import { Server, Socket } from "socket.io";
import { createMessage } from "./db/repository/chat.repository";
import { getAllJoinedUsers, getAllJoinedActivities } from "./db/repository/useractivity.repository";
import { getAllActivitiesByHost } from "./db/repository/activity.repository";

export function setupChatHandlers(io: Server) {
  io.on("connection", (socket: Socket) => {
    console.log("User connected:", socket.id);

    // Join all user's activities on connection
    socket.on("join-all-activities", async (data: { userId: string }) => {
      try {
        const { userId } = data;
        console.log("Joining all activities for user:", userId);

        // Add timeout to prevent hanging
        const timeout = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Operation timeout')), 10000);
        });

        const fetchData = async () => {
          const [joinedActivities, hostedActivities] = await Promise.all([
            getAllJoinedActivities(userId),
            getAllActivitiesByHost(userId)
          ]);
          return { joinedActivities, hostedActivities };
        };

        const { joinedActivities, hostedActivities } = await Promise.race([
          fetchData(),
          timeout
        ]) as { joinedActivities: any[], hostedActivities: any[] };

        const allActivityIds = new Set<string>();

        // Add joined activities with better error handling
        joinedActivities.forEach(ua => {
          try {
            let activityId = '';
            
            if (typeof ua.activityId === 'object' && ua.activityId !== null) {
              activityId = (ua.activityId as any)._id?.toString() || '';
            } else if (ua.activityId) {
              activityId = String(ua.activityId);
            }
            
            if (activityId && activityId !== 'undefined' && activityId !== 'null') {
              allActivityIds.add(activityId);
              console.log(`Added joined activity: ${activityId}`);
            }
          } catch (error) {
            console.error("Error processing joined activity:", error);
          }
        });

        // Add hosted activities with better error handling
        hostedActivities.forEach(activity => {
          try {
            if (activity && activity._id) {
              const activityId = activity._id.toString();
              if (activityId && activityId !== 'undefined' && activityId !== 'null') {
                allActivityIds.add(activityId);
                console.log(`Added hosted activity: ${activityId}`);
              }
            }
          } catch (error) {
            console.error("Error processing hosted activity:", error);
          }
        });

        console.log(`Total activities to join: ${allActivityIds.size}`);

        // Join all activity rooms with individual error handling
        const joinPromises = Array.from(allActivityIds).map(activityId => {
          return new Promise<void>((resolve) => {
            try {
              socket.join(`activity-${activityId}`);
              console.log(`User ${userId} joined activity room ${activityId}`);
              resolve();
            } catch (error) {
              console.error(`Failed to join activity room ${activityId}:`, error);
              resolve(); // Don't fail the whole operation
            }
          });
        });

        await Promise.all(joinPromises);

        console.log(`🎉 User ${userId} successfully joined ${allActivityIds.size} activity rooms`);

        // Send confirmation back to client
        socket.emit("joined-all-activities", {
          success: true,
          activityCount: allActivityIds.size,
          activityIds: Array.from(allActivityIds)
        });

      } catch (error) {
        console.error("❌ Error joining all activities:", error);
        socket.emit("error", { message: "Failed to join activity rooms" });
      }
    });

    // Join activity chat room (keep existing for specific activity joining)
    socket.on("join-activity", async (data: { activityId: string; userId: string }) => {
      try {
        const { activityId, userId } = data;
        
        console.log("🔍 Debug join-activity:", { activityId, userId });
        
        // Add timeout for this operation too
        const timeout = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Join activity timeout')), 5000);
        });

        const checkAuthorization = async () => {
          const joinedUsers = await getAllJoinedUsers(activityId);
          
          const isUserJoined = joinedUsers.some((userActivity) => {
            try {
              let dbUserId: string = "";
              if (typeof userActivity.userId === 'object' && userActivity.userId !== null) {
                dbUserId = (userActivity.userId as any)._id?.toString() || "";
              } else if (typeof userActivity.userId === 'string' || typeof userActivity.userId === 'number') {
                dbUserId = String(userActivity.userId);
              }
              
              return dbUserId === userId;
            } catch (error) {
              console.error("Error checking user authorization:", error);
              return false;
            }
          });

          return isUserJoined;
        };

        const isUserJoined = await Promise.race([
          checkAuthorization(),
          timeout
        ]) as boolean;

        console.log("✅ User can join:", isUserJoined);

        if (isUserJoined) {
          socket.join(`activity-${activityId}`);
          console.log(`✅ User ${userId} joined activity chat ${activityId}`);
          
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

    // Handle sending messages with improved error handling
    socket.on("send-message", async (data: {
      activityId: string;
      senderId: string;
      message: string;
    }) => {
      try {
        const { activityId, senderId, message } = data;

        console.log("Debug send-message:", { activityId, senderId, message });

        // Add timeout for message sending
        const timeout = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Send message timeout')), 10000);
        });

        const sendMessageProcess = async () => {
          // Verify user is part of this activity
          const joinedUsers = await getAllJoinedUsers(activityId);

          console.log("All joined users for activity:", activityId);
          joinedUsers.forEach((userActivity, index) => {
            try {
              const userId = typeof userActivity.userId === 'object' 
                ? (userActivity.userId as any)._id 
                : userActivity.userId;
              console.log(`${index + 1}. UserID: "${userId?.toString()}" (Original type: ${typeof userActivity.userId})`);
            } catch (error) {
              console.error(`Error processing user ${index + 1}:`, error);
            }
          });
          
          console.log("Sender ID:", senderId, "Type:", typeof senderId);

          const isUserJoined = joinedUsers.some((userActivity) => {
            try {
              let dbUserId: string = "";
              if (typeof userActivity.userId === 'object' && userActivity.userId !== null && '_id' in userActivity.userId) {
                dbUserId = (userActivity.userId as any)._id?.toString() || "";
              } else if (typeof userActivity.userId === 'string' || typeof userActivity.userId === 'number') {
                dbUserId = String(userActivity.userId);
              }
              
              if (!dbUserId) return false;
              
              const senderIdStr = senderId.toString().trim();
              const userIdStr = dbUserId.trim();
              
              console.log(`Comparing: "${userIdStr}" === "${senderIdStr}" → ${userIdStr === senderIdStr}`);
              return userIdStr === senderIdStr;
            } catch (error) {
              console.error("Error comparing user IDs:", error);
              return false;
            }
          });

          console.log("Final authorization result:", isUserJoined);

          if (!isUserJoined) {
            console.log("AUTHORIZATION FAILED for user:", senderId);
            console.log("Available user IDs:", joinedUsers.map(u => {
              try {
                let userId: string = "";
                if (typeof u.userId === 'object' && u.userId !== null && '_id' in u.userId) {
                  userId = (u.userId as { _id: any })._id?.toString();
                } else if (typeof u.userId === 'string' || typeof u.userId === 'number') {
                  userId = String(u.userId);
                }
                return userId;
              } catch (error) {
                console.error("Error extracting user ID:", error);
                return "ERROR";
              }
            }));
            throw new Error("Not authorized to send messages");
          }

          // Save message to database
          const savedMessage = await createMessage(activityId, senderId, message);
          
          // Populate sender info for the response
          await savedMessage.populate("senderId", "name email");

          console.log("Message saved successfully:", savedMessage._id);

          // Emit message to all users in the activity room
          const messageData = {
            _id: savedMessage._id,
            activityId: savedMessage.activityId,
            senderId: savedMessage.senderId,
            message: savedMessage.message,
            timestamp: savedMessage.timestamp,
            messageType: savedMessage.messageType,
          };

          io.to(`activity-${activityId}`).emit("new-message", messageData);

          console.log("Message broadcasted to activity room");

          return messageData;
        };

        await Promise.race([sendMessageProcess(), timeout]);

      } catch (error) {
        console.error("Error sending message:", error);
        const errorMessage = error instanceof Error ? error.message : "Failed to send message";
        socket.emit("error", { message: errorMessage });
      }
    });

    // Leave activity chat room
    socket.on("leave-activity", (data: { activityId: string; userId: string }) => {
      try {
        const { activityId, userId } = data;
        socket.leave(`activity-${activityId}`);
        console.log(`User ${userId} left activity chat ${activityId}`);
      } catch (error) {
        console.error("Error leaving activity:", error);
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });
}