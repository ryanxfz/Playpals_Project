import { z } from "zod"; 

export const geoPointSchema = z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
})

export const venueSchema = z.object({
    name: z.string().min(1),
    address: z.string(),
    location: geoPointSchema
})

export type Venue = z.infer<typeof venueSchema>;