import { activitySchema, Activity } from '../schema/activity.schema';
import { getCollection, DATABASE_NAME } from '../connection'
import { ObjectId } from "mongodb";
import { userSchema } from '../schema/user.schema';

export async function createActivity(input: unknown): Promise<Activity> {
    const parsed = activitySchema.parse(input);
    const activities = await getCollection(DATABASE_NAME, "Activity");
    const result = await activities.insertOne(parsed);
    return {
        ...parsed,
        _id: result.insertedId
    }
}

export async function getAllActivities(): Promise<Activity[]> {
    const activities = await getCollection(DATABASE_NAME, "Activity");
    return activities.find({})
        .toArray() as unknown as Activity[];
}

export async function getActivityById(id: string): Promise<Activity>{
    if (!ObjectId.isValid(id)) {
        throw new Error('Invalid sport type ID format');
    }

    const activities = await getCollection(DATABASE_NAME, "Activity");
    return activities.findOne({_id: new ObjectId(id)}) as unknown as Activity;
}

export async function getAllActivitiesByHost(hostId: string): Promise<Activity[]> {
    if (!ObjectId.isValid(hostId)) {
        throw new Error('Invalid host ID format');
    }
    
    const activities = await getCollection(DATABASE_NAME, "Activity");
    return activities.find({
        hostId: hostId
    }).toArray() as unknown as Activity[];
}

export async function getAllActivitiesBySportType(sportTypeId: string): Promise<Activity[]> {
    if (!ObjectId.isValid(sportTypeId)) {
        throw new Error('Invalid sport type ID format');
    }

    const activities = await getCollection(DATABASE_NAME, "Activity");
    return activities.find({sportTypeId: sportTypeId})
        .sort({ ["date"]: -1 })
        .toArray() as unknown as Activity[];
}

export async function getAllActivitiesByNameContains(name: string): Promise<Activity[]> {
    const activities = await getCollection(DATABASE_NAME, "Activity");
    return activities.find({
        name: { $regex: name, $options: 'i' }
    }).toArray() as unknown as Activity[];
}

export async function updateActivity(id: string, input: unknown) : Promise<Activity> {
    if (!ObjectId.isValid(id)){
        throw new Error('Invalid Activity ID format');
    }

    const parsed = activitySchema.parse(input);
    const activities = await getCollection(DATABASE_NAME, "Activity");

    await activities.updateOne(
        {_id: new ObjectId(id)},
        { $set: parsed }
    );

    return getActivityById(id);
}

export async function deleteActivity(id: string): Promise<boolean> {
    if (!ObjectId.isValid(id)){
        throw new Error('Invalid Activity ID format');
    }

    const activities = await getCollection(DATABASE_NAME, "Activity");
    const result = await activities.deleteOne({_id: new ObjectId(id)});

    return result.deletedCount === 1;
}
/* 
getActivities with ... amount of free space (can be done here or in frontend)
getActivitiesByVenue
getActivitiesByDateTime
...
*/
