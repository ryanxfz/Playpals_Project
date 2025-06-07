import { UserModel, IUser } from '../schema/user.schema';
import { ObjectId } from "mongodb"
 
export async function createUser(input: unknown): Promise<IUser> {
    const user = new UserModel(input as any);
    const savedUser = await user.save();
    return savedUser;
}

export async function getAllUsers(): Promise<IUser[]> {
    const users = await UserModel.find({}).lean();
    return users as IUser[];
}

export async function getUserById(id: string): Promise<IUser> {
    if (!ObjectId.isValid(id)) {
        throw new Error('Invalid User ID format');
    }
    
    const user = await UserModel.findById(id).lean();
    return user as IUser;
}

export async function updateUser(id: string, input: unknown): Promise<IUser> {
    if (!ObjectId.isValid(id)) {
        throw new Error('Invalid User ID format');
    }

    const updatedUser = await UserModel.findByIdAndUpdate(
        id,
        input as any,
        { new: true, runValidators: true }
    ).lean();

    if (!updatedUser) {
        throw new Error('User not found');
    }

    return updatedUser as IUser;
}

export async function deleteUser(id: string): Promise<boolean> {
    if (!ObjectId.isValid(id)) {
        throw new Error('Invalid User ID format');
    }

    const result = await UserModel.findByIdAndDelete(id);
    return result !== null;
}