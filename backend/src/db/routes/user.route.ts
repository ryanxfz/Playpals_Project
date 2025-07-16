import express, { Request, Response } from "express";
import { comparePasswords, hashPassword } from "../../utils/password";
import { signJwt, verifyJwt } from "../../utils/jwt";
import { UserModel } from "../schema/user.schema";
import {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} from "../repository/user.repository";

const router = express.Router();

// Create a user
router.post("/register", async (req: Request, res: Response) => {
  try {
    const { email, name, password } = req.body;
    const existing = await UserModel.findOne({ email });

    if (existing) {
      res.status(400).json({ error: "User already exists" });
      return;
    }
    const hashedPassword = await hashPassword(password);
    const newUser = new UserModel({ email, name, password: hashedPassword });
    const result = await createUser(newUser);
    const token = signJwt({ email: result.email, id: result._id }, "24h");

    res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        token: token,
        user: {
          _id: result._id,
          email: result.email,
          name: result.name,
        },
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Registration failed" });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await UserModel.findOne({ email });

    //compare password
    if (!user || !(await comparePasswords(password, user.password))) {
      res.status(400).json({ error: "invalid credentials" });
      return;
    }
    const token = signJwt({ email: user.email, id: user._id }, "24h");
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token: token,
        user: {
          _id: user._id,
          email: user.email,
          name: user.name,
        },
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed" });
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
      error: "Failed to fetch users",
    });
  }
});

router.get("/me", async (req: Request, res: Response) => {
  try {
    // Get token
    const authHeader = req.headers.authorization ?? "";
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ error: "No token provided" });
      return;
    }

    const token = authHeader.split(" ")[1];

    // Verify token
    const decoded = verifyJwt(token);
    if (!decoded || typeof decoded === "string") {
      res.status(401).json({ error: "Invalid token" });
      return;
    }

    // Get user from database
    const user = await getUserById(decoded.id);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    // Return user without password
    const { password, ...userWithoutPassword } = user;
    res.status(200).json(userWithoutPassword);
  } catch (error) {
    console.error("Error fetching current user:", error);
    res.status(400).json({
      error: error instanceof Error ? error.message : "Failed to fetch user",
    });
  }
});

// Get user by id
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const result = await getUserById(req.params.id);
    if (!result) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.status(200).json(result);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(400).json({
      error: error instanceof Error ? error.message : "Failed to fetch user",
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
      error: error instanceof Error ? error.message : "Failed to update user",
    });
  }
});

// Delete user
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const result = await deleteUser(req.params.id);
    if (!result) {
      res.status(404).json({ error: "User not found or already deleted" });
      return;
    }
    res
      .status(200)
      .json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(400).json({
      error: error instanceof Error ? error.message : "Failed to delete user",
    });
  }
});

export default router;
