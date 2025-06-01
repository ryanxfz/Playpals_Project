import { z } from 'zod';
import { ObjectId } from 'mongodb';

const objectId = z.custom<ObjectId>((val) => val instanceof ObjectId, {
  message: "Invalid ObjectId"
});

export const userActivitySchema = z.object({
    userId: objectId,
    activityId: objectId
})

export type UserActivity = z.infer<typeof userActivitySchema> & {
    _userActivityId?: ObjectId
};