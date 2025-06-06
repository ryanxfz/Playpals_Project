import { z } from "zod"; 
import { ObjectId } from 'mongodb';

export const userSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6), // ensure password is validated
  bio: z.string().optional(),
  interests: z.string().array().optional()
})

export type User = z.infer<typeof userSchema> & {
    _id?: ObjectId
};