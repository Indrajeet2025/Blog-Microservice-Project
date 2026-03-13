import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./utils/db.js";

import userRoutes from "./routes/userRoutes.js";
import { v2 as cloudinary } from "cloudinary";
import cors from "cors";

dotenv.config();
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});
const app = express();
app.use(cors());
const PORT = process.env.PORT || 8080;

connectDB();
// middleware for parsing json from req.body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1", userRoutes);

app.listen(PORT, () => {
  console.log(`server is running at ${PORT}`);
});
