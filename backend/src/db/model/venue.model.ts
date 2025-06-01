import { venueSchema, Venue } from '../schema/venue.schema';
import { getCollection, DATABASE_NAME } from '../connection'
import { ObjectId } from "mongodb"
 
export async function createVenue(input: unknown): Promise<Venue> {
    const parsed = venueSchema.parse(input);
    const venues = await getCollection(DATABASE_NAME, "Venue");
    const result = await venues.insertOne(parsed);
    return {
        ...parsed,
        _id: result.insertedId
    }
}

export async function getAllVenues(): Promise<Venue[]> {
    const venues = await getCollection(DATABASE_NAME, "Venue");
    return venues.find({})
        .toArray() as unknown as Venue[];
}

export async function getVenueById(id: string): Promise<Venue> {
    if (!ObjectId.isValid(id)){
        throw new Error('Invalid Venue ID format');
    }

    const venues = await getCollection(DATABASE_NAME, "Venue");
    return venues.findOne({_id: new ObjectId(id)}) as unknown as Venue;
}

export async function getVenueByNameContains(name: string): Promise<Venue[]> {
    const venues = await getCollection(DATABASE_NAME, "Venue");
    return venues.find({
        name: { $regex: name, $options: 'i' }
    }).toArray() as unknown as Venue[];
}

export async function getVenueByAddressContains(address: string): Promise<Venue[]> {
    const venues = await getCollection(DATABASE_NAME, "Venue");
    return venues.find({
        address: { $regex: address, $options: 'i' }
    }).toArray() as unknown as Venue[];
}

//export async function getVenueByLocation (coordinates)


export async function updateVenue(id: string, input: unknown): Promise<Venue> {
    if (!ObjectId.isValid(id)){
        throw new Error('Invalid Venue ID format');
    }

    const parsed = venueSchema.parse(input);
    const venues = await getCollection(DATABASE_NAME, "Venue");

    await venues.updateOne(
        {_id: new ObjectId(id)},
        { $set: parsed }
    );

    return getVenueById(id);
}

export async function deleteVenue(id: string): Promise<boolean> {
    if (!ObjectId.isValid(id)){
        throw new Error('Invalid Venue ID format');
    }

    const venues = await getCollection(DATABASE_NAME, "Venue");
    const result = await venues.deleteOne({ _id: new ObjectId(id)});

    return result.deletedCount === 1;
}