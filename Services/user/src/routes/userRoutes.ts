import express from "express";
import {
  getUserProfile,
  loginUser,
  myProfile,
  updateProfilePic,
  updateUser,
} from "../controllers/userController.js";
import { isAuth } from "../middleware/isAuth.js";
import uploadFile from "../middleware/multer.js";

const userRouter = express.Router();

userRouter.post("/login", loginUser);
userRouter.get("/me", isAuth, myProfile);
userRouter.get("/user/:id", getUserProfile);
userRouter.put("/user/update", isAuth, updateUser);
userRouter.put("/user/update/pic", isAuth, uploadFile, updateProfilePic);
export default userRouter;
