import { ActivityModel, IActivity } from "../schema/activity.schema";
import { ObjectId } from "mongodb";
import { UserActivityModel } from "../schema/useractivity.schema";

export async function createActivity(input: unknown): Promise<IActivity> {
  const activity = new ActivityModel(input as any);
  const savedActivity = await activity.save();
  return savedActivity;
}

export async function getAllActivities(): Promise<IActivity[]> {
  const activities = await ActivityModel.find({})
    .populate("venue", "name address location")
    .populate("hostId", "name email")
    .lean();
  return activities as IActivity[];
}

export async function getActivityById(id: string): Promise<IActivity | null> {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid Activity ID format");
  }

  const activity = await ActivityModel.findById(id)
    .populate("venue", "name address location")
    .populate("hostId", "name email")
    .lean();
  return activity as IActivity | null;
}

export async function getAllActivitiesByHost(
  hostId: string
): Promise<IActivity[]> {
  if (!ObjectId.isValid(hostId)) {
    throw new Error("Invalid host ID format");
  }

  const activities = await ActivityModel.find({ hostId })
    .populate("venue", "name address location")
    .lean();

  activities.sort((a, b) => {
    const getStatusPriority = (status: string): number => {
      switch (status?.toUpperCase()) {
        case "UPCOMING":
          return 1;
        case "COMPLETED":
          return 2;
        case "CANCELLED":
          return 3;
        default:
          return 4;
      }
    };
    const priorityA = getStatusPriority(a.status);
    const priorityB = getStatusPriority(b.status);

    if (priorityA !== priorityB) {
      return priorityA - priorityB;
    }

    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  return activities as IActivity[];
}

export async function getAllActivitiesBySportType(
  sportType: string
): Promise<IActivity[]> {
  const activities = await ActivityModel.find({
    sportType: { $regex: sportType, $options: "i" },
  })
    .populate("venue", "name address location")
    .populate("hostId", "name email")
    .lean();
  return activities as IActivity[];
}

export async function getAllActivitiesByNameContains(
  name: string
): Promise<IActivity[]> {
  const activities = await ActivityModel.find({
    title: { $regex: name, $options: "i" },
  })
    .populate("venue", "name address location")
    .populate("hostId", "name email")
    .lean();
  return activities as IActivity[];
}

export async function updateActivity(
  id: string,
  input: unknown
): Promise<IActivity> {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid Activity ID format");
  }

  const updatedActivity = await ActivityModel.findByIdAndUpdate(
    id,
    input as any,
    { new: true, runValidators: true }
  )
    .populate("venue", "name address location")
    .populate("hostId", "name email")
    .lean();

  if (!updatedActivity) {
    throw new Error("Activity not found");
  }

  return updatedActivity as IActivity;
}

export async function deleteActivity(id: string): Promise<boolean> {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid Activity ID format");
  }

  const result = await ActivityModel.findByIdAndDelete(id);

  await UserActivityModel.deleteMany({ activitiyId: id });
  return result !== null;
}
/* 
getActivitiesByVenue
getActivitiesByDateTime
getActivitiesByStatus
...
*/
