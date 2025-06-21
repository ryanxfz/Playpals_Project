import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET || "";

export function signJwt(payload: object, expiresIn: string): string {
  if (!secret) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }
  return jwt.sign(
    payload,
    secret as jwt.Secret,
    { expiresIn } as jwt.SignOptions
  );
}

export function verifyJwt(token: string): jwt.JwtPayload | null {
  if (!secret) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }

  try {
    const decoded = jwt.verify(token, secret as jwt.Secret);
    return typeof decoded === "object" ? (decoded as jwt.JwtPayload) : null;
  } catch {
    return null;
  }
}
