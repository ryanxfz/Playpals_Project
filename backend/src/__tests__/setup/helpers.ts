import { signJwt } from '../../utils/jwt';
import { UserModel } from '../../db/schema/user.schema';
import { hashPassword } from '../../utils/password';

export interface TestUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  bio?: string;
  interests?: string[];
}

export const createTestUser = async (userData: Partial<TestUser> = {}): Promise<TestUser> => {
  const defaultUser = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
    bio: 'Test bio',
    interests: [], // Empty array for now since interests are ObjectIds
    ...userData,
  };

  const hashedPassword = await hashPassword(defaultUser.password);
  const user = new UserModel({
    ...defaultUser,
    password: hashedPassword,
  });

  const savedUser = await user.save();
  return {
    ...defaultUser,
    _id: savedUser._id.toString(),
  };
};

export const generateAuthToken = (userId: string, email: string): string => {
  return signJwt({ id: userId, email }, '24h');
};

export const createAuthHeaders = (token: string) => ({
  Authorization: `Bearer ${token}`,
  'Content-Type': 'application/json',
});

export const testUserFactory = {
  build: (overrides: Partial<TestUser> = {}): Omit<TestUser, '_id'> => ({
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
    bio: 'Test bio',
    interests: [], // Empty array for now since interests are ObjectIds
    ...overrides,
  }),
  
  create: async (overrides: Partial<TestUser> = {}): Promise<TestUser> => {
    return createTestUser(overrides);
  },
};