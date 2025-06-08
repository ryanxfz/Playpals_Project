import express, { Request, Response } from "express";
import {
    createVenue,
    getAllVenues,
    getVenueById,
    getVenuesByNameContains,
    getVenuesByAddressContains,
    updateVenue,
    deleteVenue
} from '../repository/venue.repository';

const router = express.Router();

// Create a venue
router.post("/", async (req: Request, res: Response) => {
    try {
        const result = await createVenue(req.body);
        res.status(201).json(result);
    } catch (error) {
        console.error("Error creating venue");
        res.status(400).json({
            error: error instanceof Error ? error.message: "Failed to create a venue"
        });
    }
});

// Get all venues
router.get("/", async (_req: Request, res: Response) => {
  try {
    const venues = await getAllVenues();
    res.status(200).json(venues);
  } catch (error) {
    console.error("Error fetching venues:", error);
    res.status(500).json({ 
      error: "Failed to fetch venues" 
    });
  }
});

// Get venues by name contain
router.get("/name", async (req: Request, res: Response) => {
  try {
    const name = req.query.name as string;
    if (!name) {
      res.status(200).status(400).json({ error: "Name query parameter is required" });
    }
    const venues = await getVenuesByNameContains(name);
    res.json(venues);
  } catch (error) {
    console.error("Error searching venues:", error);
    res.status(500).json({ 
      error: "Failed to search venues" 
    });
  }
});

// Get venues by name contain
router.get("/address", async (req: Request, res: Response) => {
  try {
    const name = req.query.name as string;
    if (!name) {
      res.status(200).status(400).json({ error: "Address query parameter is required" });
    }
    const venues = await getVenuesByAddressContains(name);
    res.json(venues);
  } catch (error) {
    console.error("Error searching venues:", error);
    res.status(500).json({ 
      error: "Failed to search venues" 
    });
  }
});

// Get venue by id
router.get("/:id", async (req: Request, res: Response) => {
    try {
        const result = await getVenueById(req.params.id);
        if (!result) {
            res.status(404).json({ error: "Venue not found" });
        }
        res.status(200).json(result);
    } catch (error) {
        console.error("Error fetching venue:", error);
        res.status(400).json({
            error: error instanceof Error ? error.message : "Failed to fetch venue"
        });
    }
});

// Update venue
router.put("/:id", async (req: Request, res: Response) => {
    try {
        const updatedVenue = await updateVenue(req.params.id, req.body);
        res.status(200).json(updatedVenue);
    } catch (error) {
        console.error("Error updating venue:", error);
        res.status(400).json({
            error: error instanceof Error ? error.message : "Failed to update venue"
        });
    }
});

// Delete venue
router.delete("/:id", async (req: Request, res: Response) => {
    try {
        const result = await deleteVenue(req.params.id);
        if (!result) {
            res.status(404).json({ error: "Venue not found or already deleted" });
        }
        res.status(200).json({ success: true, message: "Venue deleted successfully" });
    } catch (error) {
        console.error("Error deleting venue:", error);
        res.status(400).json({
            error: error instanceof Error ? error.message : "Failed to delete venue"
        });
    }
});

export default router;