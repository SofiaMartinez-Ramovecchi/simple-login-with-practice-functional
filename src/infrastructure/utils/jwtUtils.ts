import { Response } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = "secretsecret";
// 1 hora en segundos
const EXPIRATION_SECONDS = 60 * 60;

export const generateJWT = (userId: string): string => {
  const payload = {
    userId,
    exp: Math.floor(Date.now() / 1000) + EXPIRATION_SECONDS
  };

  return jwt.sign(payload, JWT_SECRET);
};

export const clearJWT = (res: Response): void => {
  res.cookie("jwt", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    expires: new Date(0),
    path: "/",
  });
};
