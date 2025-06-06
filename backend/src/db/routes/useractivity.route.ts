import express, { Request, Response } from "express";
import { 
    createUserActivity,
    getAllUserActivities,
    getAllJoinedActivities,
    getAllJoinedUsers,
    deleteUserActivity 
} from "../repository/useractivity.repository";

const router = express.Router();

// Create a user
router.post("/", async (req: Request, res: Response) => {
    try {
        const result = await createUserActivity(req.body);
        res.status(201).json(result);
    } catch (error) {
        console.error("Error creating user activity");
        res.status(400).json({
            error: error instanceof Error ? error.message: "Failed to create a user activity"
        });
    }
});

// Get all user activities
router.get("/", async (_req: Request, res: Response) => {
  try {
    const userActivities = await getAllUserActivities();
    res.status(200).json(userActivities);
  } catch (error) {
    console.error("Error fetching user activities:", error);
    res.status(500).json({ 
      error: "Failed to fetch user activities" 
    });
  }
});

// Get all joined activities from a user id
router.get("/user/:userid", async (req: Request, res: Response) => {
    try {
        const result = await getAllJoinedActivities(req.params.userid);
        if (!result) {
            res.status(404).json({ error: "Joined activities not found" });
        }
        res.status(200).json(result);
    } catch (error) {
        console.error("Error fetching user activities:", error);
        res.status(400).json({
            error: error instanceof Error ? error.message : "Failed to fetch user activities"
        });
    }
});

// Get all joined users from a activity id
router.get("/activity/:activityid", async (req: Request, res: Response) => {
    try {
        const result = await getAllJoinedUsers(req.params.activityid);
        if (!result) {
            res.status(404).json({ error: "Joined users not found" });
        }
        res.status(200).json(result);
    } catch (error) {
        console.error("Error fetching user activities:", error);
        res.status(400).json({
            error: error instanceof Error ? error.message : "Failed to fetch user activities"
        });
    }
});

// Delete user activity (using both userId and activityId)
router.delete("/:userId/:activityId", async (req: Request, res: Response) => {
    try {
        const userId = req.params.userId;
        const activityId = req.params.activityId;
        
        const result = await deleteUserActivity(userId, activityId);
        
        if (!result) {
            res.status(404).json({ error: "User activity not found or already deleted" });
        }
        
        res.json({ 
            success: true, 
            message: "User removed from activity successfully" 
        });
    } catch (error) {
        console.error("Error removing user from activity:", error);
        res.status(400).json({
            error: error instanceof Error ? error.message : "Failed to remove user from activity"
        });
    }
});

export default router;
