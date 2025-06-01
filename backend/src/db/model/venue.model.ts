import { venueSchema, Venue } from '../schema/venue.schema';
import { getCollection, DATABASE_NAME } from '../connection'
 
export async function createVenue(input: unknown): Promise<Venue> {
    const parsed = venueSchema.parse(input);
    const userActivities = await getCollection(DATABASE_NAME, "Venue");
    const result = await userActivities.insertOne(parsed);
    return {
        ...parsed,
        _venueId: result.insertedId
    }
}