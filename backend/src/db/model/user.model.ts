import { userSchema, User } from '../schema/user.schema';
import { getCollection, DATABASE_NAME } from '../connection'
import { ObjectId } from "mongodb"
 
export async function createUser(input: unknown): Promise<User> {
    const parsed = userSchema.parse(input);
    const users = await getCollection(DATABASE_NAME, "User");
    const result = await users.insertOne(parsed);
    return {
        ...parsed,
        _id: result.insertedId
    }
}

export async function getAllUsers(): Promise<User[]> {
    const users = await getCollection(DATABASE_NAME, "User");
    return users.find({})
        .toArray() as unknown as User[];
}

export async function getUserById(id: string): Promise<User> {
    if (!ObjectId.isValid(id)){
        throw new Error('Invalid User ID format');
    }

    const users = await getCollection(DATABASE_NAME, "User");
    return users.findOne({_id: new ObjectId(id)}) as unknown as User;
}

export async function updateUser(id: string, input: unknown): Promise<User> {
    if (!ObjectId.isValid(id)){
        throw new Error('Invalid User ID format');
    }

    const parsed = userSchema.parse(input);
    const users = await getCollection(DATABASE_NAME, "User");

    await users.updateOne(
        {_id: new ObjectId(id)},
        { $set: parsed }
    );

    return getUserById(id);
}

export async function deleteUser(id: string): Promise<boolean> {
    if (!ObjectId.isValid(id)){
        throw new Error('Invalid User ID format');
    }

    const users = await getCollection(DATABASE_NAME, "User");
    const result = await users.deleteOne({ _id: new ObjectId(id)});

    return result.deletedCount === 1;
}