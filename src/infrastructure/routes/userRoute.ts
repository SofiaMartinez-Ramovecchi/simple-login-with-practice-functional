import { getUser } from "../controllers/userController.js";
import express from "express";
export const userRouter = express.Router();

userRouter.get("/", getUser);

