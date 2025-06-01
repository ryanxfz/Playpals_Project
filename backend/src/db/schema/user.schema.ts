import { z } from "zod"; 

const userSchema = z.object({
    name: z.string().min(1),
    email: z.string().email(), // Email formatting rules enforced by Gmail
    bio: z.string().optional(),
    interests: z.string().array().optional()
})

export type User = z.infer<typeof userSchema>;
