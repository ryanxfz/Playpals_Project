import { z } from "zod"; 
import { ObjectId } from 'mongodb';

const objectId = z.custom<ObjectId>((val) => val instanceof ObjectId, {
  message: "Invalid ObjectId"
});

export const userSchema = z.object({
    name: z.string().min(1),
    email: z.string().email(), // Email formatting rules enforced by Gmail
    bio: z.string().optional(),
    interests: objectId.array().optional()
})

export type User = z.infer<typeof userSchema> & {
    _id?: ObjectId
};
