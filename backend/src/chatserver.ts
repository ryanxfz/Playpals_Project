// import express, { Request, Response } from "express";
// import { createServer } from "http";
// import { Server } from "socket.io";
// import { setupSwagger } from "./openapi/swagger.config";
// import { connectToMongoDB } from "./db/connection";
// import activityRoutes from "./db/routes/activity.route";
// import sportTypeRoutes from "./db/routes/sporttype.route";
// import userRoutes from "./db/routes/user.route";
// import userActivityRoutes from "./db/routes/useractivity.route";
// import venueRoutes from "./db/routes/venue.route";
// import chatRoutes from "./db/routes/chat.route";
// import { createMessage } from "./db/repository/chat.repository";
// import { getAllJoinedUsers } from "./db/repository/useractivity.repository";
// import dotenv from "dotenv";

// dotenv.config();

// const app = express();
// const server = createServer(app);
// const io = new Server(server, {
//   cors: {
//     origin: "*",
//     methods: ["GET", "POST"],
//   },
// });

// const PORT: number = Number(process.env.PORT) || 3001;

// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // CORS middleware
// app.use((_req, res, next) => {
//   res.header("Access-Control-Allow-Origin", "*");
//   res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
//   res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
//   next();
// });

// app.get("/", (req: Request, res: Response) => {
//   res.send("Backend is running!");
// });

// // Test mongo connection
// app.get("/db-test", async (req: Request, res: Response) => {
//   try {
//     await connectToMongoDB();
//     res.json({ 
//       success: true,
//       message: "MongoDB connection successful!" 
//     });
//   } catch (error) {
//     console.error("Database connection failed:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to connect to MongoDB",
//       error: error instanceof Error ? error.message : String(error)
//     });
//   }
// });

// // Setup Swagger documentation
// setupSwagger(app);

// // Routes
// app.use("/api/activity", activityRoutes);
// app.use("/api/sporttype", sportTypeRoutes);
// app.use("/api/user", userRoutes);
// app.use("/api/useractivity", userActivityRoutes);
// app.use("/api/venue", venueRoutes);
// app.use("/api/chat", chatRoutes); // Add this

// // Socket.io connection handling
// io.on("connection", (socket) => {
//   console.log("User connected:", socket.id);

//   // Join activity chat room
//   socket.on("join-activity", async (data: { activityId: string; userId: string }) => {
//     try {
//       const { activityId, userId } = data;
      
//       // Verify user is part of this activity
//       const joinedUsers = await getAllJoinedUsers(activityId);
//       const isUserJoined = joinedUsers.some(
//         (userActivity) => userActivity.userId.toString() === userId
//       );

//       if (isUserJoined) {
//         socket.join(`activity-${activityId}`);
//         console.log(`User ${userId} joined activity chat ${activityId}`);
        
//         // Notify others that user joined
//         socket.to(`activity-${activityId}`).emit("user-joined", {
//           message: "A user joined the chat",
//           userId,
//           timestamp: new Date(),
//         });
//       } else {
//         socket.emit("error", { message: "Not authorized to join this chat" });
//       }
//     } catch (error) {
//       console.error("Error joining activity:", error);
//       socket.emit("error", { message: "Failed to join chat" });
//     }
//   });

//   // Handle sending messages
//   socket.on("send-message", async (data: {
//     activityId: string;
//     senderId: string;
//     message: string;
//   }) => {
//     try {
//       const { activityId, senderId, message } = data;

//       // Verify user is part of this activity
//       const joinedUsers = await getAllJoinedUsers(activityId);
//       const isUserJoined = joinedUsers.some(
//         (userActivity) => userActivity.userId.toString() === senderId
//       );

//       if (!isUserJoined) {
//         socket.emit("error", { message: "Not authorized to send messages" });
//         return;
//       }

//       // Save message to database
//       const savedMessage = await createMessage(activityId, senderId, message);
      
//       // Populate sender info for the response
//       await savedMessage.populate("senderId", "name email");

//       // Emit message to all users in the activity room
//       io.to(`activity-${activityId}`).emit("new-message", {
//         _id: savedMessage._id,
//         activityId: savedMessage.activityId,
//         senderId: savedMessage.senderId,
//         message: savedMessage.message,
//         timestamp: savedMessage.timestamp,
//         messageType: savedMessage.messageType,
//       });

//     } catch (error) {
//       console.error("Error sending message:", error);
//       socket.emit("error", { message: "Failed to send message" });
//     }
//   });

//   // Leave activity chat room
//   socket.on("leave-activity", (data: { activityId: string; userId: string }) => {
//     const { activityId, userId } = data;
//     socket.leave(`activity-${activityId}`);
//     console.log(`User ${userId} left activity chat ${activityId}`);
//   });

//   socket.on("disconnect", () => {
//     console.log("User disconnected:", socket.id);
//   });
// });

// // Error handling middleware
// app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
//   console.error(err.stack);
//   res.status(500).json({ error: "Something went wrong!" });
// });

// // Start server
// server.listen(PORT, async () => {
//   try {
//     await connectToMongoDB();
//     console.log(`Server running on http://localhost:${PORT}`);
//     console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
//   } catch (error) {
//     console.error("Failed to start server:", error);
//     process.exit(1);
//   }
// });