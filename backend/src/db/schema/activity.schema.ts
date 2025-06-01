import { z } from "zod"; 
import { ObjectId } from 'mongodb';

const objectId = z.custom<ObjectId>((val) => val instanceof ObjectId, {
  message: "Invalid ObjectId"
});

export const activitySchema = z.object({
    title: z.string(),
    description: z.string(),
    date: z.string().datetime(),
    sportType: z.string(),
    venue: objectId,
    maxPlayers: z.number(),
    hostId: objectId
})

export type Activity = z.infer<typeof activitySchema>;