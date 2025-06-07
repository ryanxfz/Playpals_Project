import { UserActivityModel, IUserActivity } from '../schema/useractivity.schema';
import { ObjectId } from 'mongodb';

export async function createUserActivity(input: unknown): Promise<IUserActivity> {
    const userActivity = new UserActivityModel(input as any);
    const savedUserActivity = await userActivity.save();
    return savedUserActivity;
}

export async function getAllUserActivities(): Promise<IUserActivity[]> {
    const userActivities = await UserActivityModel.find({})
        .populate('userId', 'name email')
        .populate('activityId', 'title description date sportType')
        .lean();
    return userActivities as IUserActivity[];
}

// Gets all joined activities of a user. Returns the UserActivity object, not only userId
export async function getAllJoinedActivities(userId: string): Promise<IUserActivity[]> {
    if (!ObjectId.isValid(userId)) {
        throw new Error('Invalid user ID format');
    }
    
    const userActivities = await UserActivityModel.find({
        userId: new ObjectId(userId)
    })
        .populate('activityId', 'title description date sportType venue maxPlayers hostId')
        .lean();
    return userActivities as IUserActivity[];
}

// Gets all joined users of an activity. Returns the UserActivity object, not only activityId
export async function getAllJoinedUsers(activityId: string): Promise<IUserActivity[]> {
    if (!ObjectId.isValid(activityId)) {
        throw new Error('Invalid activity ID format');
    }  
    
    const userActivities = await UserActivityModel.find({
        activityId: new ObjectId(activityId)
    })
        .populate('userId', 'name email bio')
        .lean();
    return userActivities as IUserActivity[];
}

// Use this for the host to kick a user out of an activity
export async function deleteUserActivity(userId: string, activityId: string): Promise<boolean> {
    if (!ObjectId.isValid(userId) || !ObjectId.isValid(activityId)) {
        throw new Error('Invalid user or activity ID format');
    }  

    const result = await UserActivityModel.findOneAndDelete({
        userId: new ObjectId(userId),
        activityId: new ObjectId(activityId)
    });

    return result !== null;
}