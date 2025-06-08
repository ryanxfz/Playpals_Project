import { UserModel, IUser } from '../schema/user.schema';
import { ObjectId } from "mongodb"

export async function createUser(input: unknown): Promise<IUser> {
    const user = new UserModel(input as any);
    const savedUser = await user.save();
    return savedUser;
}