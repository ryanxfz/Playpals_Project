import express, { Request, Response } from "express";
import { getDb } from "./db/connection";
import authRouter from "./routes/auth.routes";

const app = express();
const PORT: number = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/auth", authRouter);

app.get("/", (req: Request, res: Response) => {
  res.send("Backend is running!");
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
