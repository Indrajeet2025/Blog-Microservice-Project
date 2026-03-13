import { AuthenticatedRequest } from "../middleware/isAuth.js";
import getBuffer from "../utils/dataUri.js";
import { sql } from "../utils/db.js";
import { invalidateChannelJob } from "../utils/rabbitmq.js";
import TryCatch from "../utils/trycatch.js";
import cloudinary from "cloudinary";

import { GoogleGenAI } from "@google/genai";

export const createBlog = TryCatch(async (req: AuthenticatedRequest, res) => {
  const { title, description, blogcontent, category } = req.body;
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

  const cloud = await cloudinary.v2.uploader.upload(fileBuffer.content, {
    folder: "blogs",
  });

  const result =
    await sql`INSERT INTO blogs(title, description,image, blogcontent, category,author)
                           VALUES (${title},${description},${cloud.secure_url},${blogcontent},${category},${req.user?._id}) RETURNING *`;

  await invalidateChannelJob(["blogs:*"]);

  return res.status(200).json({
    success: true,
    message: "blog created...",
    blog: result[0],
  });
});

export const updateBlog = TryCatch(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { title, description, blogcontent, category } = req.body;

  const file = req.file;

  const blog = await sql`SELECT * FROM blogs WHERE id=${id}`;

  if (!blog.length) {
    return res.status(404).json({
      success: false,
      message: "No blog with this id",
    });
  }

  if (blog[0].author !== req.user?._id) {
    return res.status(401).json({
      success: false,
      message: "You are not author of this blog",
    });
  }

  let image_url = blog[0].image;

  if (file) {
    const fileBuffer = getBuffer(file);
    if (!fileBuffer || !fileBuffer.content) {
      return res.status(400).json({
        success: false,
        message: "failed to generate buffer..",
      });
    }
    const cloud = await cloudinary.v2.uploader.upload(fileBuffer.content, {
      folder: "blogs",
    });

    image_url = cloud.secure_url;
  }

  const updatedBlog = await sql`UPDATE blogs 
                          SET title = ${title || blog[0].title},
                          description = ${description || blog[0].description},
                          image = ${image_url},
                          blogcontent = ${blogcontent || blog[0].blogcontent},
                          category = ${category || blog[0].category}
                          WHERE id = ${id}
                          RETURNING *`;

  await invalidateChannelJob(["blogs:*", `blog:${id}`]);

  return res.status(200).json({
    success: true,
    message: "Blog Updated",
    blog: updatedBlog[0],
  });
});

export const deleteBlog = TryCatch(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const blog = await sql`SELECT * FROM blogs WHERE id=${id}`;
  if (!blog.length) {
    return res.status(404).json({
      success: false,
      message: "No blog with this id",
    });
  }

  if (blog[0].author !== req.user?._id) {
    return res.status(401).json({
      success: false,
      message: "You are not author of this blog",
    });
  }

  await sql`DELETE FROM savedblogs where blogid = ${id} `;
  await sql`DELETE FROM comments where blogid = ${id} `;
  await sql`DELETE FROM blogs where id = ${id} `;

  await invalidateChannelJob(["blogs:*", `blog:${id}`]);

  return res.status(200).json({
    success: true,
    message: "blog deleted successfully...",
  });
});

export const aiTitleResponse = TryCatch(async (req, res) => {
  try {
    const { text } = req.body;

    console.log("AI /title called. text:", text);
    console.log("GEMINI key present:", !!process.env.GEMINI_API_KEY);

    if (!text?.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Text is required" });
    }

    const prompt = `Correct the grammar of the following blog title and return only the corrected title: "${text}"`;

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
    });

    console.log("Gemini raw response:", response);

    const rawText =
      (response as any).text || (response as any).response?.text?.();

    if (!rawText) {
      return res
        .status(500)
        .json({ success: false, message: "Empty AI response" });
    }

    const result = String(rawText)
      .replace(/\*\*/g, "")
      .replace(/[\r\n]+/g, " ")
      .replace(/[*_`~]/g, "")
      .trim();

    return res.status(200).json({ success: true, title: result });
  } catch (err: any) {
    console.log("AI title ERROR:", err);
    return res.status(500).json({
      success: false,
      message: err?.message || "AI title failed",
    });
  }
});
