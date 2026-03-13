import { sql } from "../utils/db.js";
import TryCatch from "../utils/trycatch.js";
import dotnev from "dotenv";
import axios from "axios";
import { redisClient } from "../server.js";
import { AuthenticatedRequest } from "../middleware/isAuth.js";

dotnev.config();

export const getAllBlogs = TryCatch(async (req, res) => {
  const { searchQuery = "", category = "" } = req.query;
  const cacheKey = `blogs:${searchQuery}:${category}`;
  const cachedData = await redisClient.get(cacheKey);

  if (cachedData) {
    console.log(`serving from redis cache`);

    return res.json(JSON.parse(cachedData));
  }

  let blogs;
  if (searchQuery && category) {
    blogs = await sql`SELECT * FROM blogs WHERE (title ILIKE ${
      "%" + searchQuery + "%"
    }
      or description ILIKE ${"%" + searchQuery + "%"}
    ) 
    AND category = ${category}  
    
    ORDER BY createdAt DESC`;
  } else if (searchQuery) {
    blogs = await sql`SELECT * FROM blogs WHERE (title ILIKE ${
      "%" + searchQuery + "%"
    }
        or description ILIKE ${"%" + searchQuery + "%"}
      ) ORDER BY createdAt DESC`;
  } else if (category) {
    blogs = await sql`SELECT * FROM blogs WHERE category=${category}
      ORDER BY createdAt DESC`;
  } else {
    blogs = await sql`SELECT * FROM blogs ORDER BY createdAt DESC`;
  }

  console.log("serving from db");

  await redisClient.set(cacheKey, JSON.stringify(blogs), { EX: 3600 });

  return res.status(200).json({
    blogs,
  });
});

export const getSingleBlog = TryCatch(async (req, res) => {
  const blogid = req.params.id;

  const cacheKey = `blog:${blogid}`;

  const cachedData = await redisClient.get(cacheKey);
  if (cachedData) {
    console.log(`serving single blog from redis cache`);

    return res.json(JSON.parse(cachedData));
  }

  const blog = await sql`SELECT * FROM blogs where id = ${blogid}`;
  if (blog.length === 0) {
    return res.status(404).json({
      success: false,
      message: "No blog found with this id...",
    });
  }

  console.log("author is :" + blog[0].author);

  const { data } = await axios.get(
    `${process.env.USER_SERVICE}/api/v1/user/${blog[0].author}`
  );

  const resposeData = {
    blog: blog[0],
    author: data,
  };

  await redisClient.set(cacheKey, JSON.stringify(resposeData), { EX: 3600 });

  return res.status(200).json({
    success: true,
    message: "Successfully fetched blog",
    blog: blog[0],
    author: data,
  });
});

export const addComment = TryCatch(async (req: AuthenticatedRequest, res) => {
  const { id: blogid } = req.params;
  const { comment } = req.body;

  await sql`INSERT INTO comments (comment,blogid,userid,username) values (${comment},${blogid},${req.user?._id},${req.user?.name}) RETURNING *`;

  res.json({
    message: "comment added...",
  });
});

export const getAllComments = TryCatch(async (req, res) => {
  const { id } = req.params;

  const comments =
    await sql`SELECT * FROM comments WHERE blogid=${id} ORDER BY createdAt DESC`;

  res.json(comments);
});

export const deleteComment = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    const { commentid } = req.params;

    const comment = await sql`SELECT * FROM comments WHERE id = ${commentid}`;

    if (comment[0].userid !== req.user?._id) {
      return res.status(401).json({
        message: "You are not owner of this comment...",
      });
    }

    await sql`DELETE FROM comments WHERE id=${commentid} `;

    res.json({
      message: "comment deleted..",
    });
  }
);

export const saveBlog = TryCatch(async (req: AuthenticatedRequest, res) => {
  const { blogid } = req.params;
  const userid = req.user?._id;

  if (!blogid || !userid) {
    return res.status(400).json({
      message: "Missing blog id or userid",
    });
  }

  const existing =
    await sql`SELECT * FROM  savedblogs WHERE userid = ${userid} AND blogid = ${blogid}`;

  if (existing.length === 0) {
    await sql`INSERT INTO savedblogs (blogid,userid) VALUES(${blogid},${userid})`;
    return res.json({
      message: "Blog Saved",
    });
  } else {
    await sql`DELETE FROM savedblogs WHERE userid=${userid} AND blogid=${blogid}`;
    return res.json({
      message: "Blog Unsaved",
    });
  }
});

export const getSavedBlog = TryCatch(async (req: AuthenticatedRequest, res) => {
  const blogs =
    await sql`SELECT * FROM savedblogs WHERE userid=${req.user?._id}`;

  res.json(blogs);
});
