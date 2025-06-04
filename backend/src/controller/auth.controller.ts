import { Request, Response } from "express";
import { hashPassword, comparePasswords } from "../utils/password";
import { signJwt } from "../utils/jwt";
import { createUser, findUserByEmail } from "../db/model/user.model";
import {User} from "../db/model/user.model";

export const register = async (req: Request, res: Response) => {
  try {
    const { email, name, password } = req.body;
    
    // Check if user exists
    if (findUserByEmail(email)) {
      res.status(400).json({ error: "User already exists" });
      return; // Explicit return after response
    }

    // Create new user
    const hashedPassword = await hashPassword(password);
    const newUser: User = { email, name, password: hashedPassword };
    createUser(newUser);

    res.status(201).json({ message: "User created" }); // No return keyword
  } catch (error) {
    res.status(500).json({ error: "Registration failed" });
  }
};

export const login = async (req: Request, res: Response) => {
 try {
    const { email, password } = req.body;
    const user = findUserByEmail(email);
    
    // Validate user
    if (!user || !(await comparePasswords(password, user.password))) {
      res.status(401).json({ error: "Invalid credentials" });
      return; // Explicit return after response
    }

    // Create JWT
    const token = signJwt({ email: user.email }, "1h");
    res.json({ token }); // No return keyword
  } catch (error) {
    res.status(500).json({ error: "Login failed" });
  }
}