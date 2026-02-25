import { Response } from "express";
import jwt from "jsonwebtoken"; // ✅ FIX

const JWT_SECRET = process.env.JWT_SECRET || "secret";
const JWT_EXPIRY = process.env.JWT_EXPIRY || "3600";

const generateJWT = (userId: string) => {
  const token = jwt.sign(
    { userId },
    JWT_SECRET,
    { expiresIn: Number(JWT_EXPIRY) }
  );

  return token;
};

const clearJWT = (res: Response) => {
  res.cookie("jwt", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    expires: new Date(0),
    path: "/",
  });
};

export { generateJWT, clearJWT };

