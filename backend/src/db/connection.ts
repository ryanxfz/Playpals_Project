import mongoose from "mongoose";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const uri = process.env.DATABASE_URI ?? "";
export const DATABASE_NAME = process.env.DATABASE_NAME || "PlayPals";

if (!uri) {
  throw new Error("Please define DATABASE_URI in .env file");
}

// Connect to MongoDB using Mongoose
export async function connectToMongoDB() {
  try {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(uri, {
        dbName: DATABASE_NAME,
      });
      console.log("Successfully connected to MongoDB with Mongoose!");
      console.log(`Database: ${DATABASE_NAME}`);
      console.log(`Connection state: ${mongoose.connection.readyState}`);
    }
    return mongoose.connection;
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    throw error;
  }
}

// Handle connection events
mongoose.connection.on("connected", () => {
  console.log("Mongoose connected to MongoDB");
});

mongoose.connection.on("error", (err) => {
  console.error("Mongoose connection error:", err);
});

mongoose.connection.on("disconnected", () => {
  console.log("Mongoose disconnected from MongoDB");
});

// Close connection
export async function closeMongoDB() {
  try {
    await mongoose.connection.close();
    console.log("MongoDB connection closed");
  } catch (error) {
    console.error("Error closing MongoDB connection:", error);
    throw error;
  }
}

export default mongoose;
