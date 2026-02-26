import { Request, Response } from "express";
import { userModel } from "../models/userModel.js";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { clearJWT } from "../utils/jwtUtils.js";
import { loginService } from "../../aplicacion/usuario/userService.js";
dotenv.config();

const registerUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      res.status(400).json({ message: "Missing credentials!" });
      return;
    }

    const existingEmail = await userModel.findOne({ email });
    const existingUsername = await userModel.findOne({ username });
    if (existingEmail || existingUsername) {
      res.status(400).json({
        message: existingEmail
          ? "Email already exists!"
          : "Username already exists!",
      });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new userModel({
      username,
      email,
      password: hashedPassword,
    });
    await newUser.save();
    res.status(201).json({ message: "User created successfully!" });
  } catch (error) {
    res.status(500).json({ message: "No se pudo registrar usuario" });
    return;
  }
};
const loginUser = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: "Missing credentials" });
    return;
  }

  try {
    const result = await loginService(email, password);

    if ((result as any).error) {
      res.status(401).json(result);
      return;
    }

    const token = (result as any).jwt;

    // 🔐 Seteamos la cookie acá (capa HTTP)
    res.cookie("jwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 1000 * 60 * 60 * 24, // 1 día
      path: "/", // importante
    });

    res.status(200).json({ message: "Login successful" });
    return;

  } catch (err: any) {
    res.status(500).json({ message: err.message });
    return;
  }
};
const logoutUser = async (req: Request, res: Response): Promise<void> => {
  try {
    clearJWT(res);
    res.status(200).json({ message: "Logout successful!" });
  } catch (error) {
    throw new Error("No se pudo limpiar las cookies")
  }
};
export { registerUser, loginUser, logoutUser };
