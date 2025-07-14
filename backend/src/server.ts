import express, { Request, Response } from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { connectToMongoDB } from "./db/connection";
import { setupSwagger } from "./openapi/swagger.config";
import activityRoutes from "./db/routes/activity.route";
import sportTypeRoutes from "./db/routes/sporttype.route";
import userRoutes from "./db/routes/user.route";
import userActivityRoutes from "./db/routes/useractivity.route";
import venueRoutes from "./db/routes/venue.route";
import chatRoutes from "./db/routes/chat.route";
import { createMessage } from "./db/repository/chat.repository";
import { getAllJoinedUsers } from "./db/repository/useractivity.repository";
import { setupChatHandlers } from "./chatserver";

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

//chat server
setupChatHandlers(io);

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