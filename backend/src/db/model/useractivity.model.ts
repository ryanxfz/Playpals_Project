import { userActivitySchema, UserActivity } from '../schema/useractivity.schema';
import { getCollection, DATABASE_NAME } from '../connection'
 
export async function createUserActivity(input: unknown): Promise<UserActivity> {
    const parsed = userActivitySchema.parse(input);
    const userActivities = await getCollection(DATABASE_NAME, "UserActivity");
    const result = await userActivities.insertOne(parsed);
    return {
        ...parsed,
        _userActivityId: result.insertedId
    }
}