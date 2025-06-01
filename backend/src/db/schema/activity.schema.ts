import { z } from "zod"; 
import { ObjectId } from 'mongodb';

const objectId = z.custom<ObjectId>((val) => val instanceof ObjectId, {
  message: "Invalid ObjectId"
});

export const activitySchema = z.object({
    title: z.string().min(1),
    description: z.string().max(200).optional(),
    date: z.string().datetime(),
    sportType: z.string(),
    venue: objectId,
    maxPlayers: z.number().min(1), //maxPlayers doesn't include the host
    hostId: objectId
})

export type Activity = z.infer<typeof activitySchema> & {
    _activityId?: ObjectId
};