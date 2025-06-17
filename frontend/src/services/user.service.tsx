// for user management in user profile (not for authentication)

import { API_BASE_URL } from "../constants";

export interface IUser {
  _id?: string;
  name: string;
  email: string;
  password?: string;
  createdAt?: Date;
  updatedAt?: Date;
  bio?: string;
  interests?: string[];
}

export const userService = {
  // Create user
  async createUser(
    user: Omit<IUser, "_id" | "createdAt" | "updatedAt">
  ): Promise<IUser> {
    const response = await fetch(`${API_BASE_URL}/user/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user),
    });
    if (!response.ok) throw new Error("Failed to create user");
    return response.json();
  },
  // Get all users
  async getAllUsers(): Promise<IUser[]> {
    const response = await fetch(`${API_BASE_URL}/user`);
    if (!response.ok) throw new Error("Failed to fetch users");
    return response.json();
  },

  // Get user by ID
  async getUserById(id: string): Promise<IUser> {
    const response = await fetch(`${API_BASE_URL}/user/${id}`);
    if (!response.ok) throw new Error("Failed to fetch user");
    return response.json();
  },

  // Update user
  async updateUser(id: string, user: Partial<IUser>): Promise<IUser> {
    const response = await fetch(`${API_BASE_URL}/user/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user),
    });
    if (!response.ok) throw new Error("Failed to update user");
    return response.json();
  },

  // Delete user
  async deleteUser(id: string): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${API_BASE_URL}/user/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to delete user");
    return response.json();
  },
};
