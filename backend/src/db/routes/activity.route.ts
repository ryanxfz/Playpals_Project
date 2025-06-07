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
    res.status(200).json(activities);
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
    res.status(200).json(activities);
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
    res.status(200).json(activities);
  } catch (error) {
    console.error("Error fetching activities by sport type:", error);
    res.status(400).json({ 
      error: error instanceof Error ? error.message : "Failed to fetch activities" 
    });
  }
});

// Get activities by name
router.get("/name", async (req: Request, res: Response) => {
  try {
    const name = req.query.name as string;
    if (!name) {
      res.status(200).status(400).json({ error: "Name query parameter is required" });
    }
    const activities = await getAllActivitiesByNameContains(name);
    res.json(activities);
  } catch (error) {
    console.error("Error searching activities:", error);
    res.status(500).json({ 
      error: "Failed to search activities" 
    });
  }
});

// Get activity by id
router.get("/:id", async (req: Request, res: Response) => {
    try {
        const activity = await getActivityById(req.params.id);
        if (!activity) {
            res.status(404).json({ error: "Activity not found" });
        }
        res.status(200).json(activity);
    } catch (error) {
        console.error("Error fetching activity:", error);
        res.status(400).json({
            error: error instanceof Error ? error.message : "Failed to fetch activity"
        });
    }
});

// Update activity
router.put("/:id", async (req: Request, res: Response) => {
    try {
        const updatedActivity = await updateActivity(req.params.id, req.body);
        res.status(200).json(updatedActivity);
    } catch (error) {
        console.error("Error updating activity:", error);
        res.status(400).json({
            error: error instanceof Error ? error.message : "Failed to update activity"
        });
    }
});

// Delete activity
router.delete("/:id", async (req: Request, res: Response) => {
    try {
        const result = await deleteActivity(req.params.id);
        if (!result) {
            res.status(404).json({ error: "Activity not found or already deleted" });
        }
        res.status(200).json({ success: true, message: "Activity deleted successfully" });
    } catch (error) {
        console.error("Error deleting activity:", error);
        res.status(400).json({
            error: error instanceof Error ? error.message : "Failed to delete activity"
        });
    }
});

export default router;