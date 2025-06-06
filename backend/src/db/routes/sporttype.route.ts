import express, { Request, Response } from "express";
import { 
    createSportType,
    getAllSportTypes,
    getSportTypeById,
    updateSportType,
    deleteSportType 
} from "../repository/sporttype.repository";

const router = express.Router();

// Create a sport type
router.post("/", async (req: Request, res: Response) => {
    try {
        const result = await createSportType(req.body);
        res.status(201).json(result);
    } catch (error) {
        console.error("Error creating sport type");
        res.status(400).json({
            error: error instanceof Error ? error.message: "Failed to create a sport type"
        });
    }
});

// Get all sport types
router.get("/", async (_req: Request, res: Response) => {
  try {
    const sportTypes = await getAllSportTypes();
    res.status(200).json(sportTypes);
  } catch (error) {
    console.error("Error fetching sport types:", error);
    res.status(500).json({ 
      error: "Failed to fetch sport types" 
    });
  }
});

// Get sport type by id
router.get("/:id", async (req: Request, res: Response) => {
    try {
        const result = await getSportTypeById(req.params.id);
        if (!result) {
            res.status(404).json({ error: "Sport type not found" });
        }
        res.status(200).json(result);
    } catch (error) {
        console.error("Error fetching sport type:", error);
        res.status(400).json({
            error: error instanceof Error ? error.message : "Failed to fetch sport type"
        });
    }
});

// Update sport type
router.put("/:id", async (req: Request, res: Response) => {
    try {
        const updatedSportType = await updateSportType(req.params.id, req.body);
        res.status(200).json(updatedSportType);
    } catch (error) {
        console.error("Error updating sport type:", error);
        res.status(400).json({
            error: error instanceof Error ? error.message : "Failed to update sport type"
        });
    }
});

// Delete sport type
router.delete("/:id", async (req: Request, res: Response) => {
    try {
        const result = await deleteSportType(req.params.id);
        if (!result) {
            res.status(404).json({ error: "Sport type not found or already deleted" });
        }
        res.status(200).json({ success: true, message: "Sport type deleted successfully" });
    } catch (error) {
        console.error("Error deleting sport type:", error);
        res.status(400).json({
            error: error instanceof Error ? error.message : "Failed to delete sport type"
        });
    }
});

export default router;