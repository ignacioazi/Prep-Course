import jwt from "jsonwebtoken";

const DEFAULT_SECRET = "dev-secret-change-me";
const JWT_EXPIRY = "7d";

export interface JwtPayload {
  userId: string;
  role: string;
}

export function signJwt(payload: JwtPayload): string {
  const secret = process.env.JWT_SECRET || DEFAULT_SECRET;
  return jwt.sign(payload, secret, { expiresIn: JWT_EXPIRY });
}

export function verifyJwt(token: string): JwtPayload {
  const secret = process.env.JWT_SECRET || DEFAULT_SECRET;
  return jwt.verify(token, secret) as JwtPayload;
}
