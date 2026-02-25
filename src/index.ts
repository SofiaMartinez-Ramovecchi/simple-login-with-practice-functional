import express, { Request, Response, NextFunction } from "express";
import dotenv from "dotenv";
import { connectDB } from "./infrastructure/mongodb/config/database.js";
import cookieParser from "cookie-parser";

import authenticateUser from "./infrastructure/middlewares/authMiddleware.js";
import { authRouter } from "./infrastructure/routes/authRoute.js";
import { userRouter } from "./infrastructure/routes/userRoute.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 🔹 Conexión DB
connectDB();

// 🔹 Middlewares base
app.use(express.json());
app.use(cookieParser());

// 🔹 Rutas públicas
app.use("/api", authRouter);

// 🔹 Rutas protegidas
app.use("/api/user", authenticateUser, userRouter);

// 🔹 Health check
app.get("/", (req: Request, res: Response) => {
  res.send("JWT Authentication System is running!");
});


// 🔥 MIDDLEWARE GLOBAL DE ERRORES (SIEMPRE AL FINAL)
app.use(
  (err: unknown, req: Request, res: Response, next: NextFunction) => {

    // Error de JSON malformado
    if (err instanceof SyntaxError && "body" in (err as any)) {
      return res.status(400).json({
        error: "Malformed JSON body",
      });
    }

    console.error("Unhandled error:", err);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
