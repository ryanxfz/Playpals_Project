import express, { Request, Response } from "express";
import { createServer } from "http"; // Add this
import { Server } from "socket.io"; // Add this
import { connectToMongoDB } from "./db/connection";
import { setupSwagger } from "./openapi/swagger.config";
import activityRoutes from "./db/routes/activity.route";
import sportTypeRoutes from "./db/routes/sporttype.route";
import userRoutes from "./db/routes/user.route";
import userActivityRoutes from "./db/routes/useractivity.route";
import venueRoutes from "./db/routes/venue.route";
import chatRoutes from "./db/routes/chat.route"; // Add this
import { createMessage } from "./db/repository/chat.repository"; // Add this
import { getAllJoinedUsers } from "./db/repository/useractivity.repository"; // Add this

const app = express();
const server = createServer(app); // Change this line
const io = new Server(server, { // Add Socket.io server
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const PORT: number = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS middleware
app.use((_req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
  next();
});

app.get("/", (req: Request, res: Response) => {
  res.send("Backend is running!");
});

// Test MongoDB connection
app.get("/db-test", async (req: Request, res: Response) => {
  try {
    await connectToMongoDB();
    res.json({ 
      success: true,
      message: "MongoDB connection successful!" 
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    res.status(500).json({
      success: false,
      message: "Failed to connect to MongoDB",
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Setup Swagger documentation
setupSwagger(app);

// Routes
app.use("/api/activity", activityRoutes);
app.use("/api/sporttype", sportTypeRoutes);
app.use("/api/user", userRoutes);
app.use("/api/useractivity", userActivityRoutes);
app.use("/api/venue", venueRoutes);
app.use("/api/chat", chatRoutes); // Add chat routes

// Socket.io connection handling
io.on("connection", (socket) => {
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
        console.log("❌ User not authorized to join:", userId);
        socket.emit("error", { message: "Not authorized to join this chat" });
      }
    } catch (error) {
      console.error("Error joining activity:", error);
      socket.emit("error", { message: "Failed to join chat" });
    }
  });

  // Handle sending messages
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
    
    // FIX: Use the SAME logic as join-activity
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
      // Fix the logging here too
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

// Error handling middleware
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

// Start server only after MongoDB connection
async function startServer() {
  try {
    // Wait for MongoDB connection
    await connectToMongoDB();
    
    // Start the server (changed from app.listen to server.listen)
    server.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
      console.log('MongoDB connection established successfully');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();