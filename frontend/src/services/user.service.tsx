const API_BASE_URL = '/api';

export interface IUser {
  _id?: string;
  name: string;
  email: string;
  password?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export const userService = {
  // Create user
  async createUser(user: Omit<IUser, '_id' | 'createdAt' | 'updatedAt'>): Promise<IUser> {
    const response = await fetch(`${API_BASE_URL}/user/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    if (!response.ok) throw new Error('Failed to create user');
    return response.json();
  },
};