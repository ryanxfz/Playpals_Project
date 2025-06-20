import { SportTypeModel, ISportType } from '../schema/sporttype.schema';
import { ObjectId } from "mongodb"

export async function createSportType(input: unknown): Promise<ISportType> {
    const sportType = new SportTypeModel(input as any);
    const savedSportType = await sportType.save();
    return savedSportType;
}

export async function getAllSportTypes(): Promise<ISportType[]> {
    const sportTypes = await SportTypeModel.find({}).lean().sort({ sportName: 1 });
    return sportTypes as ISportType[];
}

export async function getSportTypeById(id: string): Promise<ISportType> {
    if (!ObjectId.isValid(id)){
        throw new Error('Invalid SportType ID format');
    }
    
    const sportType = await SportTypeModel.findById(id).lean();
    return sportType as ISportType;
}

export async function updateSportType(id: string, input: unknown): Promise<ISportType> {
    if (!ObjectId.isValid(id)) {
        throw new Error('Invalid SportType ID format');
    }

    const updatedSportType = await SportTypeModel.findByIdAndUpdate(
        id,
        input as any,
        { new: true, runValidators: true }
    ).lean();

    if (!updatedSportType) {
        throw new Error('SportType not found');
    }

    return updatedSportType as ISportType;
}

export async function deleteSportType(id: string): Promise<boolean> {
    if (!ObjectId.isValid(id)) {
        throw new Error('Invalid SportType ID format');
    }

    const result = await SportTypeModel.findByIdAndDelete(id);
    return result !== null;
}

