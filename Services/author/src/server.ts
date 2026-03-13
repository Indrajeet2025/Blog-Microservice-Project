import express from "express";
import dotnev from "dotenv";
import { sql } from "./utils/db.js";
import blogRoutes from "./routes/blog.js";
import { v2 as cloudinary } from "cloudinary";
import { connectRabbitMQ } from "./utils/rabbitmq.js";
import cors from "cors";

dotnev.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});
const app = express();
app.use(express.json());
app.use(cors());
connectRabbitMQ();

const PORT = process.env.PORT;
console.log("DB URL:", process.env.NEONDB_CONN_STRING);

app.use("/api/v1", blogRoutes);
async function initDB() {
  try {
    await sql`CREATE TABLE IF NOT EXISTS blogs(
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description VARCHAR(255) NOT NULL,
                blogcontent TEXT NOT NULL,  
                image VARCHAR(255) NOT NULL,  
                category VARCHAR(255) NOT NULL,
                author VARCHAR(255) NOT NULL,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );`;

    await sql`CREATE TABLE IF NOT EXISTS comments(
        id SERIAL PRIMARY KEY,
        comment VARCHAR(255) NOT NULL,
        userid VARCHAR(255) NOT NULL, 
        username VARCHAR(255) NOT NULL,
        blodid VARCHAR(255) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`;

    await sql`CREATE TABLE IF NOT EXISTS savedblogs(
  id SERIAL PRIMARY KEY,
  userid VARCHAR(255) NOT NULL, 
  blodid VARCHAR(255) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`;

    console.log("Database initialized successfully");
  } catch (error) {
    console.log("Error initDb :", error);
  }
}

initDB().then(() =>
  app.listen(PORT, () => {
    console.log(`server is running on ${PORT}`);
  })
);
