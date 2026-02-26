import { Request, Response } from "express";

const getUser = async (req: Request, res: Response): Promise<void> => {

  console.log("pendeja haceme un pete si lo arreglo")
  if (!req.user) {
    res.status(401).json({ message: "Not authorized" });
    return;
  }

  res.status(200).json(req.user);
};

export { getUser };
