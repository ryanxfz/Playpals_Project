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