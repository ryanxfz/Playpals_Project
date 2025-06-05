import express, { Request, Response } from "express";
import { 
    createActivity,
    getAllActivities,
    getActivityById,
    getAllActivitiesByHost,
    getAllActivitiesBySportType,
    getAllActivitiesByNameContains,
    updateActivity,
    deleteActivity    
} from "../repository/activity.repository";

const router = express.Router();

// Create an activity
router.post("/", async (req: Request, res: Response) => {
    try {
        const result = await createActivity(req.body);
        res.status(201).json(result);
    } catch (error) {
        console.error("Error creating activity");
        res.status(400).json({
            error: error instanceof Error ? error.message: "Failed to create an activity"
        });
    }
});

// Get all activities
router.get("/", async (_req: Request, res: Response) => {
  try {
    const activities = await getAllActivities();
    res.json(activities);
  } catch (error) {
    console.error("Error fetching activities:", error);
    res.status(500).json({ 
      error: "Failed to fetch activities" 
    });
  }
});

// Get activities by host
router.get("/host/:hostId", async (req: Request, res: Response) => {
  try {
    const activities = await getAllActivitiesByHost(req.params.hostId);
    res.json(activities);
  } catch (error) {
    console.error("Error fetching activities by host:", error);
    res.status(400).json({ 
      error: error instanceof Error ? error.message : "Failed to fetch activities" 
    });
  }
});

// Get activities by sport type
router.get("/sport/:sportTypeId", async (req: Request, res: Response) => {
  try {
    const activities = await getAllActivitiesBySportType(req.params.sportTypeId);
    res.json(activities);
  } catch (error) {
    console.error("Error fetching activities by sport type:", error);
    res.status(400).json({ 
      error: error instanceof Error ? error.message : "Failed to fetch activities" 
    });
  }
});





export default router;