import express, { Request, Response } from "express";
import { getDb } from "./db/connection";
import activityRoutes from "./db/routes/activity.route";
import sportTypeRoutes from "./db/routes/sporttype.route";
import userRoutes from "./db/routes/user.route";
import userActivityRoutes from "./db/routes/useractivity.route";
import venueRoutes from "./db/routes/venue.route";


const app = express();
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

// Routes list
app.use("/api/activity", activityRoutes);
app.use("/api/sporttype", sportTypeRoutes);
app.use("/api/user", userRoutes);
app.use("/api/useractivity", userActivityRoutes);
app.use("/api/venue", venueRoutes);


// Error handling middleware
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});


// Test MongoDB connection
app.get("/db-test", async (req: Request, res: Response) => {
  try {
    const db = await getDb("admin");
    
    await db.command({ ping: 1 });
    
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

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
