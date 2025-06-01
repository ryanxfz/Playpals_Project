import { activitySchema, Activity } from '../schema/activity.schema';
import { getCollection, DATABASE_NAME } from '../connection'
 
export async function createActivity(input: unknown): Promise<Activity> {
    const parsed = activitySchema.parse(input);
    const activities = await getCollection(DATABASE_NAME, "Activity");
    const result = await activities.insertOne(parsed);
    return {
        ...parsed,
        _activityId: result.insertedId
    }
}