export interface User {
  email: string;
  name?: string;
  password: string; // hashed
}
//mock database
const users = new Map<string, User>();

export function createUser(user: User) {
  users.set(user.email, user);
}

export function findUserByEmail(email: string) {
  return users.get(email);
}
