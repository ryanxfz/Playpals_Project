import jwt from 'jsonwebtoken';

const secret = process.env.JWT_SECRET || "";

export function signJwt(payload: object, expiresIn: "1h"){
  return jwt.sign(payload, secret, { expiresIn });
}
export function verifyJwt(token: string) {
  try {
    return jwt.verify(token, secret);
  } catch {
    return null;
  }
}