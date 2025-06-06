import { sportTypeSchema, SportType } from "../schema/sporttype.schema";
import { getCollection, DATABASE_NAME } from '../connection'
import { ObjectId } from "mongodb"

export async function createSportType (input: unknown) : Promise<SportType> {
    const parsed = sportTypeSchema.parse(input);
    const sportTypes = await getCollection(DATABASE_NAME, "SportType");
    const result = await sportTypes.insertOne(parsed);
    return {
        ...parsed,
        _id: result.insertedId
    }
}

export async function getAllSportTypes(): Promise<SportType[]> {
    const sportTypes = await getCollection(DATABASE_NAME, "SportType");
    return sportTypes.find({})
        .toArray() as unknown as SportType[];
}

export async function getSportTypeById(id: string): Promise<SportType> {
    if (!ObjectId.isValid(id)){
        throw new Error('Invalid SportType ID format');
    }
    
    const sportTypes = await getCollection(DATABASE_NAME, "SportType");
    return sportTypes.findOne({_id: new ObjectId(id)}) as unknown as SportType;
}

export async function updateSportType(id: string, input: unknown): Promise<SportType> {
    if (!ObjectId.isValid(id)){
        throw new Error('Invalid SportType ID format');
    }

    const parsed = sportTypeSchema.parse(input);
    const sportTypes = await getCollection(DATABASE_NAME, "SportType");

    await sportTypes.updateOne(
        {_id: new ObjectId(id)},
        { $set: parsed }
    )

    return getSportTypeById(id);
}

export async function deleteSportType(id: string): Promise<boolean> {
    if (!ObjectId.isValid(id)){
        throw new Error('Invalid SportType ID format');
    }

    const sportTypes = await getCollection(DATABASE_NAME, "SportType");
    const result = await sportTypes.deleteOne({ _id: new ObjectId(id)});

    return result.deletedCount === 1;
}

