import express from "express";
import { isAuth } from "../middleware/isAuth.js";
import uploadFile from "../middleware/multer.js";
import {
  aiTitleResponse,
  createBlog,
  deleteBlog,
  updateBlog,
} from "../controller/blogController.js";

const blogRouter = express.Router();

blogRouter.post("/blog/new", isAuth, uploadFile, createBlog);
blogRouter.put("/blog/:id", isAuth, uploadFile, updateBlog);
blogRouter.delete("/blog/:id", isAuth, uploadFile, deleteBlog);
blogRouter.post("/ai/title", aiTitleResponse);

export default blogRouter;
