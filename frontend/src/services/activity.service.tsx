import { API_BASE_URL } from "../constants";
import type { IUser } from "./user.service";

export type ActivityVenue =
  | string
  | {
      _id: string;
      name: string;
      address: string;
      location?: {
        latitude: number;
        longitude: number;
      };
    };

export type ActivitySportType =
  | string
  | {
      _id: string;
      sportName: string;
    };

export type ActivityHost =
  | string
  | {
      _id: string;
      name: string;
      email: string;
    };

// Activity interfaces
export interface IActivity {
  _id: string;
  title: string;
  description: string;
  date: Date;
  sportType: ActivitySportType;
  venue: ActivityVenue;
  maxPlayers: number;
  hostId: ActivityHost;
  status: "upcoming" | "completed" | "cancelled";
  createdAt?: Date;
  updatedAt?: Date;
}

export const activityService = {
  // Create activity
  async createActivity(
    activity: Omit<IActivity, "_id" | "createdAt" | "updatedAt">
  ): Promise<IActivity> {
    const response = await fetch(`${API_BASE_URL}/activity`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(activity),
    });
    if (!response.ok) throw new Error("Failed to create activity");
    return response.json();
  },

  // Get all activities
  async getAllActivities(): Promise<IActivity[]> {
    const response = await fetch(`${API_BASE_URL}/activity`);
    if (!response.ok) throw new Error("Failed to fetch activities");
    return response.json();
  },

  // Get activity by ID
  async getActivityById(id: string): Promise<IActivity> {
    const response = await fetch(`${API_BASE_URL}/activity/${id}`);
    if (!response.ok) throw new Error("Failed to fetch activity");
    return response.json();
  },

  // Get activities by host
  async getActivitiesByHost(hostId: string): Promise<IActivity[]> {
    const response = await fetch(`${API_BASE_URL}/activity/host/${hostId}`);
    if (!response.ok) throw new Error("Failed to fetch activities by host");
    return response.json();
  },

  // Get activities by sport type
  async getActivitiesBySportType(sportTypeId: string): Promise<IActivity[]> {
    const response = await fetch(
      `${API_BASE_URL}/activity/sport/${sportTypeId}`
    );
    if (!response.ok)
      throw new Error("Failed to fetch activities by sport type");
    return response.json();
  },

  // Search activities by name
  async searchActivitiesByName(name: string): Promise<IActivity[]> {
    const response = await fetch(
      `${API_BASE_URL}/activity/name?name=${encodeURIComponent(name)}`
    );
    if (!response.ok) throw new Error("Failed to search activities");
    return response.json();
  },

  // Update activity
  async updateActivity(
    id: string,
    activity: Partial<IActivity>
  ): Promise<IActivity> {
    const response = await fetch(`${API_BASE_URL}/activity/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(activity),
    });
    if (!response.ok) throw new Error("Failed to update activity");
    return response.json();
  },

  // Delete activity
  async deleteActivity(
    id: string
  ): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${API_BASE_URL}/activity/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to delete activity");
    return response.json();
  },
};
