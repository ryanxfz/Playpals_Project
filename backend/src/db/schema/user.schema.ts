import { z } from "zod"; 

const userSchema = z.object({
    name: z.string(),
    email: z.string().email(), // Email formatting rules enforced by Gmail
    bio: z.string(),
    interests: z.string().array()
})

export type User = z.infer<typeof userSchema>;
