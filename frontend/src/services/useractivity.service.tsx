import { API_BASE_URL } from "../constants";
import type { IActivity } from "./activity.service";

export interface IPopulatedUserActivity
  extends Omit<IUserActivity, "activityId"> {
  activityId: IActivity;
}

export interface IUserActivity {
  _id?: string;
  userId: string;
  activityId: string;
  joinedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export const userActivityService = {
  // Create user activity (join activity)
  async joinActivity(
    userActivity: Omit<
      IUserActivity,
      "_id" | "createdAt" | "updatedAt" | "joinedAt"
    >
  ): Promise<IUserActivity> {
    const response = await fetch(`${API_BASE_URL}/useractivity`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userActivity),
    });
    if (!response.ok) throw new Error("Failed to join activity");
    return response.json();
  },

  // Get all user activities
  async getAllUserActivities(): Promise<IUserActivity[]> {
    const response = await fetch(`${API_BASE_URL}/useractivity`);
    if (!response.ok) throw new Error("Failed to fetch user activities");
    return response.json();
  },

  // Get activities joined by user
  async getJoinedActivities(userId: string): Promise<IPopulatedUserActivity[]> {
    const response = await fetch(`${API_BASE_URL}/useractivity/user/${userId}`);
    if (!response.ok) throw new Error("Failed to fetch joined activities");
    return response.json();
  },

  // Get users joined in activity
  async getJoinedUsers(activityId: string): Promise<IPopulatedUserActivity[]> {
    const response = await fetch(
      `${API_BASE_URL}/useractivity/activity/${activityId}`
    );
    if (!response.ok) throw new Error("Failed to fetch joined users");
    return response.json();
  },

  // Leave activity
  async leaveActivity(
    userId: string,
    activityId: string
  ): Promise<{ success: boolean; message: string }> {
    const response = await fetch(
      `${API_BASE_URL}/useractivity/${userId}/${activityId}`,
      {
        method: "DELETE",
      }
    );
    if (!response.ok) throw new Error("Failed to leave activity");
    return response.json();
  },
};
