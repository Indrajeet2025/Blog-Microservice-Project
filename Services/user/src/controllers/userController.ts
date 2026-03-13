import User from "../models/user.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import TryCatch from "../utils/trycatch.js";
import { AuthenticatedRequest } from "../middleware/isAuth.js";
import getBuffer from "../utils/dataUri.js";
import { v2 as cloudinary } from "cloudinary";
import { oauth2client } from "../utils/googleConfig.js";
import axios from "axios";

dotenv.config();
type GoogleUserInfo = { email: string; name: string; picture: string };

export const loginUser = TryCatch(async (req, res) => {
  const { code } = req.body;

  if (!code) {
    return res.status(400).json({
      success: false,
      message: "Authorization code is required..",
    });
  }

  const googleRes = await oauth2client.getToken(code);
  oauth2client.setCredentials(googleRes.tokens);

  const userRes = await axios.get<GoogleUserInfo>(
    "https://www.googleapis.com/oauth2/v1/userinfo",
    { params: { alt: "json", access_token: googleRes.tokens.access_token } }
  );

  const { email, name, picture } = userRes.data;

  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({ name, email, image: picture });
  }

  const token = jwt.sign({ user }, process.env.SECRET_KEY as string, {
    expiresIn: "5d",
  });

  return res.status(200).json({
    success: true,
    message: "Login Success",
    token,
    user,
  });
});

export const myProfile = TryCatch(async (req: AuthenticatedRequest, res) => {
  const user = req.user;

  res.status(200).json({
    success: true,
    user,
  });
});

export const getUserProfile = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No user with this id",
      });
      return;
    }

    res.json(user);
  }
);

export const updateUser = TryCatch(async (req: AuthenticatedRequest, res) => {
  const { name, instagram, facebook, linkedin, bio } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      name,
      instagram,
      facebook,
      linkedin,
      bio,
    },
    {
      new: true,
    }
  );

  const token = jwt.sign({ user }, process.env.SECRET_KEY as string, {
    expiresIn: "5d",
  });

  return res.status(200).json({
    success: true,
    message: "User updated successfully...",
    token,
    user,
  });
});

export const updateProfilePic = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    const file = req.file;
    console.log(file);
    if (!file) {
      return res.status(400).json({
        success: false,
        message: "bad request or file is missing..",
      });
    }

    const fileBuffer = getBuffer(file);
    if (!fileBuffer || !fileBuffer.content) {
      return res.status(400).json({
        success: false,
        message: "bad request or file buffer is missing..",
      });
    }

    const cloud = await cloudinary.uploader.upload(fileBuffer.content, {
      folder: "blogs",
    });

    const user = await User.findByIdAndUpdate(
      req.user?._id,
      {
        image: cloud.secure_url,
      },
      { new: true }
    );

    const token = jwt.sign({ user }, process.env.SECRET_KEY as string, {
      expiresIn: "5d",
    });

    return res.status(200).json({
      success: true,
      message: "User updated successfully...",
      token,
      user,
    });
  }
);
