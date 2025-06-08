import { VenueModel, IVenue } from '../schema/venue.schema';
import { ObjectId } from 'mongodb';

export async function createVenue(input: unknown): Promise<IVenue> {
    const venue = new VenueModel(input as any);
    const savedVenue = await venue.save();
    return savedVenue;
}

export async function getAllVenues(): Promise<IVenue[]> {
    const venues = await VenueModel.find({}).lean();
    return venues as IVenue[];
}

export async function getVenueById(id: string): Promise<IVenue | null> {
    if (!ObjectId.isValid(id)) {
        throw new Error('Invalid Venue ID format');
    }
    
    const venue = await VenueModel.findById(id).lean();
    return venue as IVenue | null;
}

export async function updateVenue(id: string, input: unknown): Promise<IVenue> {
    if (!ObjectId.isValid(id)) {
        throw new Error('Invalid Venue ID format');
    }

    const updatedVenue = await VenueModel.findByIdAndUpdate(
        id,
        input as any,
        { new: true, runValidators: true }
    ).lean();

    if (!updatedVenue) {
        throw new Error('Venue not found');
    }

    return updatedVenue as IVenue;
}

export async function deleteVenue(id: string): Promise<boolean> {
    if (!ObjectId.isValid(id)) {
        throw new Error('Invalid Venue ID format');
    }

    const result = await VenueModel.findByIdAndDelete(id);
    return result !== null;
}

// Search venues by name
export async function getVenuesByNameContains(name: string): Promise<IVenue[]> {
    const venues = await VenueModel.find({
        name: { $regex: name, $options: 'i' }
    }).lean();
    return venues as IVenue[];
}

// Search venues by address
export async function getVenuesByAddressContains(address: string): Promise<IVenue[]> {
    const venues = await VenueModel.find({
        address: { $regex: address, $options: 'i' }
    }).lean();
    return venues as IVenue[];
}

// Find venues within a certain distance (using MongoDB's geospatial queries)
export async function getVenuesNearLocation(
    latitude: number, 
    longitude: number, 
    maxDistanceInMeters: number = 5000
): Promise<IVenue[]> {
    // Create a 2dsphere index on location for geospatial queries
    // This should be done once during setup
    await VenueModel.collection.createIndex({ "location": "2dsphere" });

    const venues = await VenueModel.find({
        location: {
            $near: {
                $geometry: {
                    type: "Point",
                    coordinates: [longitude, latitude] // Note: longitude first, then latitude
                },
                $maxDistance: maxDistanceInMeters
            }
        }
    }).lean();

    return venues as IVenue[];
}