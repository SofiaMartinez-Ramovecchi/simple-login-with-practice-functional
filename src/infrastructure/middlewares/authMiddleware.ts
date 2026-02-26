import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { userModel } from "../models/userModel.js";

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

const authenticateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const token = req.cookies.jwt;
    console.log(token)
    if (!token) {
      return res.status(401).json({ message: "No token" });
    }

    const JWT_SECRET = "secretsecret";
    const decoded = jwt.verify(token, JWT_SECRET);
    if (typeof decoded === "string") {
      throw new Error("Invalid token asdasdsd");
    }
    const userId = decoded.userId as string;
    const user = await userModel.findById(userId).select("_id username email");

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user;
    next();

  } catch (err) {
    console.error("Auth error:", err);
    return res.status(401).json({ message: "Invalid token" });
  }
};
export default authenticateUser;
