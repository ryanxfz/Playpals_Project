import { ActivityModel, IActivity } from '../schema/activity.schema';
import { ObjectId } from 'mongodb';
import { UserActivityModel } from '../schema/useractivity.schema';

export async function createActivity(input: unknown): Promise<IActivity> {
    const activity = new ActivityModel(input as any);
    const savedActivity = await activity.save();
    return savedActivity;
}

export async function getAllActivities(): Promise<IActivity[]> {
    const activities = await ActivityModel.find({})
        .populate('venue', 'name address location')
        .populate('hostId', 'name email')
        .lean();
    return activities as IActivity[];
}

export async function getActivityById(id: string): Promise<IActivity | null> {
    if (!ObjectId.isValid(id)) {
        throw new Error('Invalid Activity ID format');
    }
    
    const activity = await ActivityModel.findById(id)
        .populate('venue', 'name address location')
        .populate('hostId', 'name email')
        .lean();
    return activity as IActivity | null;
}

export async function getAllActivitiesByHost(hostId: string): Promise<IActivity[]> {
    if (!ObjectId.isValid(hostId)) {
        throw new Error('Invalid host ID format');
    }
    
    const activities = await ActivityModel.find({ hostId })
        .populate('venue', 'name address location')
        .lean()
        .sort({date : 1});

    
    return activities as IActivity[];
}

export async function getAllActivitiesBySportType(sportType: string): Promise<IActivity[]> {
    const activities = await ActivityModel.find({ 
        sportType: { $regex: sportType, $options: 'i' } 
    })
        .populate('venue', 'name address location')
        .populate('hostId', 'name email')
        .lean();
    return activities as IActivity[];
}

export async function getAllActivitiesByNameContains(name: string): Promise<IActivity[]> {
    const activities = await ActivityModel.find({
        title: { $regex: name, $options: 'i' }
    })
        .populate('venue', 'name address location')
        .populate('hostId', 'name email')
        .lean();
    return activities as IActivity[];
}

export async function updateActivity(id: string, input: unknown): Promise<IActivity> {
    if (!ObjectId.isValid(id)) {
        throw new Error('Invalid Activity ID format');
    }

    const updatedActivity = await ActivityModel.findByIdAndUpdate(
        id,
        input as any,
        { new: true, runValidators: true }
    )
        .populate('venue', 'name address location')
        .populate('hostId', 'name email')
        .lean();

    if (!updatedActivity) {
        throw new Error('Activity not found');
    }

    return updatedActivity as IActivity;
}

export async function deleteActivity(id: string): Promise<boolean> {
    if (!ObjectId.isValid(id)) {
        throw new Error('Invalid Activity ID format');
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
