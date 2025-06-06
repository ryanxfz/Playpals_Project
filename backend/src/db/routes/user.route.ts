import express, { Request, Response } from "express";
import {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
} from '../repository/user.repository';

const router = express.Router();

// Create a user
router.post("/", async (req: Request, res: Response) => {
    try {
        const result = await createUser(req.body);
        res.status(201).json(result);
    } catch (error) {
        console.error("Error creating user");
        res.status(400).json({
            error: error instanceof Error ? error.message: "Failed to create a user"
        });
    }
});

// Get all users
router.get("/", async (_req: Request, res: Response) => {
  try {
    const users = await getAllUsers();
    res.status(200).json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ 
      error: "Failed to fetch users" 
    });
  }
});

// Get user by id
router.get("/:id", async (req: Request, res: Response) => {
    try {
        const result = await getUserById(req.params.id);
        if (!result) {
            res.status(404).json({ error: "User not found" });
        }
        res.status(200).json(result);
    } catch (error) {
        console.error("Error fetching user:", error);
        res.status(400).json({
            error: error instanceof Error ? error.message : "Failed to fetch user"
        });
    }
});

// Update user
router.put("/:id", async (req: Request, res: Response) => {
    try {
        const updatedUser = await updateUser(req.params.id, req.body);
        res.status(200).json(updatedUser);
    } catch (error) {
        console.error("Error updating user:", error);
        res.status(400).json({
            error: error instanceof Error ? error.message : "Failed to update user"
        });
    }
});

// Delete user
router.delete("/:id", async (req: Request, res: Response) => {
    try {
        const result = await deleteUser(req.params.id);
        if (!result) {
            res.status(404).json({ error: "User not found or already deleted" });
        }
        res.status(200).json({ success: true, message: "User deleted successfully" });
    } catch (error) {
        console.error("Error deleting user:", error);
        res.status(400).json({
            error: error instanceof Error ? error.message : "Failed to delete user"
        });
    }
});

export default router;