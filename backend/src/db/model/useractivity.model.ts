import { userActivitySchema, UserActivity } from '../schema/useractivity.schema';
import { getCollection, DATABASE_NAME } from '../connection'
import { ObjectId } from "mongodb";
 
export async function createUserActivity(input: unknown): Promise<UserActivity> {
    const parsed = userActivitySchema.parse(input);
    const userActivities = await getCollection(DATABASE_NAME, "UserActivity");
    const result = await userActivities.insertOne(parsed);
    return {
        ...parsed,
        _id: result.insertedId
    }
}

export async function getAllUserActivities(): Promise<UserActivity[]> {
    const userActivities = await getCollection(DATABASE_NAME, "UserActivity");
    return userActivities.find({})
        .toArray() as unknown as UserActivity[];
}

// Gets all joined activities of a user. Returns the UserActivity object, not only userId
export async function getAllJoinedActivities(userId: string): Promise<UserActivity[]> {
    if (!ObjectId.isValid(userId)) {
        throw new Error('Invalid user ID format');
    }
    
    const userActivities = await getCollection(DATABASE_NAME, "UserActivity");
    return userActivities.find({
        userId: userId
    }).toArray() as unknown as UserActivity[];
}

// Gets all joined users of an activity. Returns the UserActivity object, not only activityId
export async function getAllJoinedUsers(activityId: string): Promise<UserActivity[]> {
    if (!ObjectId.isValid(activityId)) {
        throw new Error('Invalid activity ID format');
    }  
    
    const userActivities = await getCollection(DATABASE_NAME, "UserActivity");
    return userActivities.find({
        activityId: activityId
    }).toArray() as unknown as UserActivity[];
}

// Use this for the host to kick a user out of an activity
export async function deleteUserActivity(userId: string, activityId: string): Promise<boolean> {
    if (!ObjectId.isValid(userId) || !ObjectId.isValid(activityId)) {
        throw new Error('Invalid user or activity ID format');
    }  

    const userActivities = await getCollection(DATABASE_NAME, "UserActivity");
    const result = await userActivities.deleteOne({
        userId: new ObjectId(userId),
        activityId: new ObjectId(activityId)
    });

    return result.deletedCount === 1;
}

