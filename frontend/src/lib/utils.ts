import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { activityService } from "@/services/activity.service";
import type { NavigateFunction } from "react-router-dom";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getInitials(name: string) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
};

export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) => {
  const R = 6371; // Radius of the Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

export async function updatePastActivitiesStatus(): Promise<number> {
  try {
    const activities = await activityService.getAllActivities();
    
    const now = new Date();
    const pastActivities = activities.filter(activity => 
      new Date(activity.date) < now && 
      activity.status !== "completed"
    );
    
    const updatePromises = pastActivities.map(activity => 
      activityService.updateActivity(activity._id as string, { 
        status: "completed" 
      })
    );
    
    await Promise.all(updatePromises);
    
    console.log(`Updated ${pastActivities.length} past activities to "completed"`);
    return pastActivities.length;
  } catch (error) {
    console.error("Error updating past activities:", error);
    throw error;
  }
}

export const navigateToActivityChat = (
  navigate: NavigateFunction,
  activityId: string 
) => {
  navigate('/chat', {state: {selectedActivityId: activityId}})
};

