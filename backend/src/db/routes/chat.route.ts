import express, { Request, Response } from "express";
import {
  createMessage,
  getMessagesByActivity,
  getLatestMessagesByActivity,
} from "../repository/chat.repository";

const router = express.Router();

// Get messages for an activity
router.get("/activity/:activityId", async (req: Request, res: Response) => {
  try {
    const { activityId } = req.params;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const messages = await getMessagesByActivity(activityId, limit, offset);
    res.status(200).json(messages.reverse()); // Reverse to show oldest first
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(400).json({
      error: error instanceof Error ? error.message : "Failed to fetch messages",
    });
  }
});

// Get latest message for an activity
router.get("/activity/:activityId/latest", async (req: Request, res: Response) => {
  try {
    const { activityId } = req.params;
    const latestMessage = await getLatestMessagesByActivity(activityId);
    res.status(200).json(latestMessage);
  } catch (error) {
    console.error("Error fetching latest message:", error);
    res.status(400).json({
      error: error instanceof Error ? error.message : "Failed to fetch latest message",
    });
  }
});

export default router;