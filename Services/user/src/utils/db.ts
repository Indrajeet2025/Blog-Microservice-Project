import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI as string);
    console.log(`MongoDB Connected : ${conn.connection.host}`);
    console.log(`connected to :${mongoose.connection.name}`);
  } catch (error: any) {
    console.error(error.message);
    process.exit(1);
  }
};
