import {
  UserActivityModel,
  IUserActivity,
} from "../schema/useractivity.schema";
import { ObjectId } from "mongodb";
import { getAllActivitiesByHost } from "./activity.repository";

export async function createUserActivity(
  input: unknown
): Promise<IUserActivity> {
  const userActivity = new UserActivityModel(input as any);
  const savedUserActivity = await userActivity.save();
  return savedUserActivity;
}

export async function getAllUserActivities(): Promise<IUserActivity[]> {
  const userActivities = await UserActivityModel.find({})
    .populate("userId", "name email")
    .populate({
      path: "activityId",
      select: "title description date sportType venue maxPlayers hostId status",
      populate: [
        {
          path: "sportType",
          select: "sportName",
        },
        {
          path: "venue",
          select: "name address location",
        },
        {
          path: "hostId",
          select: "name email",
        },
      ],
    })
    .lean();
  return userActivities as IUserActivity[];
}

// Gets all joined activities of a user. Returns the UserActivity object, not only userId
export async function getAllJoinedActivities(
  userId: string
): Promise<IUserActivity[]> {
  if (!ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID format");
  }

  // First, get all user activities for this user
  const userActivities = await UserActivityModel.find({
    userId: new ObjectId(userId),
  })
    .populate({
      path: "activityId",
      select: "title description date sportType venue maxPlayers hostId status",
      populate: [
        {
          path: "sportType",
          select: "sportName",
        },
        {
          path: "venue",
          select: "name address location",
        },
        {
          path: "hostId",
          select: "name email",
        },
      ],
    })
    .lean();


  // Get all activities where the user is the host
  const hostedActivities = await getAllActivitiesByHost(userId);
  const hostedActivityIds = new Set(
    hostedActivities.map((activity) => activity._id.toString())
  );

  // Filter out activities where the user is the host
  const filteredActivities = userActivities.filter((ua) => {
    if (!ua.activityId) return false;
    const activityId = (ua.activityId as any)._id.toString();
    return !hostedActivityIds.has(activityId);
  });

  // Sort activities by date (earliest to latest)
  filteredActivities.sort((a, b) => {
    const dateA = new Date((a.activityId as any).date).getTime();
    const dateB = new Date((b.activityId as any).date).getTime();
    return dateA - dateB; // ascending order (earliest first)
  });

  return filteredActivities as IUserActivity[];
}

// Gets all joined users of an activity. Returns the UserActivity object, not only activityId
export async function getAllJoinedUsers(
  activityId: string
): Promise<IUserActivity[]> {
  if (!ObjectId.isValid(activityId)) {
    throw new Error("Invalid activity ID format");
  }

  const userActivities = await UserActivityModel.find({
    activityId: new ObjectId(activityId),
  })
    .populate("userId", "name email bio")
    .populate({
      path: "activityId",
      select: "title description date sportType venue maxPlayers hostId status",
      populate: [
        {
          path: "sportType",
          select: "sportName",
        },
        {
          path: "venue",
          select: "name address location",
        },
        {
          path: "hostId",
          select: "name email",
        },
      ],
    })
    .lean();

  return userActivities as IUserActivity[];
}

// Use this for the host to kick a user out of an activity
export async function deleteUserActivity(
  userId: string,
  activityId: string
): Promise<boolean> {
  if (!ObjectId.isValid(userId) || !ObjectId.isValid(activityId)) {
    throw new Error("Invalid user or activity ID format");
  }

  const result = await UserActivityModel.findOneAndDelete({
    userId: new ObjectId(userId),
    activityId: new ObjectId(activityId),
  });

  return result !== null;
}
