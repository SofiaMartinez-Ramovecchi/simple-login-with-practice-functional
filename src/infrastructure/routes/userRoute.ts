import { getUser } from "../controllers/userController.js";
import express from "express";
import authenticateUser from "../middlewares/authMiddleware.js";
export const userRouter = express.Router();

userRouter.get("/", authenticateUser, getUser);

