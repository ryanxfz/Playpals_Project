import { z } from "zod"; 
import { ObjectId } from 'mongodb';

export const sportTypeSchema = z.object({
    sportName: z.string().min(1),
})

export type SportType = z.infer<typeof sportTypeSchema> & {
    _id?: ObjectId
};
