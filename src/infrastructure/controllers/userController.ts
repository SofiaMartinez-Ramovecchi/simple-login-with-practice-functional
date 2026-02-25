import { Request, Response } from "express";
import { userModel } from "../models/userModel.js";

const getUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const user = await userModel.findById(userId, "_id username email");
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(400).json("No existe ese usuario")
  }
};

export { getUser };
