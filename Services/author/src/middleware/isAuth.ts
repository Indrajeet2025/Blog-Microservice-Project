import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload, decode } from "jsonwebtoken";

interface IUser extends Document {
    _id:string
  name: string;
  email: string;
  image: string;
  instagram: string;
  facebook: string;
  linkedin: string;
  bio: string;
}

export interface AuthenticatedRequest extends Request {
  user?: IUser | null;
}

export const isAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Please Login - No auth header",
      });

      return;
    }

    const token = authHeader.split(" ")[1];

    const decodeValue = jwt.verify(
      token,
      process.env.SECRET_KEY as string,
    ) as JwtPayload;

    if (!decodeValue || !decodeValue.user) {
      res.status(401).json({
        success: false,
        message: "Invalid token",
      });
      return;
    }

    req.user = decodeValue.user;
    next();
  } catch (error) {
    console.log("JWT verification error", error);
    res.status(401).json({
      success: false,
      message: "Please login - JWT error",
    });
  }
};
