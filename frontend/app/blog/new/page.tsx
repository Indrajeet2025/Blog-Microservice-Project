"use client";

import React, { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Cookies from "js-cookie";
import axios from "axios";
import toast from "react-hot-toast";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  author_service,
  useAppData,
  blogCategories,
} from "@/context/appContext";

// ✅ Jodit must be dynamically imported in Next.js (no SSR)
const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

type AddBlogResponse = {
  success: boolean;
  message: string;
  blog: any;
};

type FormState = {
  title: string;
  description: string;
  category: string;
  image: File | null;
};

const BlogPage = () => {
  const editor = useRef<any>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [content, setContent] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const { fetchBlogs } = useAppData();

  const [formData, setFormData] = useState<FormState>({
    title: "",
    description: "",
    category: "",
    image: null,
  });

  const config = useMemo(
    () => ({
      readonly: false,
      placeholder: "Start typing...",
    }),
    []
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFormData((prev) => ({ ...prev, image: file }));
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      category: "",
      image: null,
    });
    setContent("");
    if (fileRef.current) fileRef.current.value = ""; // ✅ clear file input
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // ✅ simple client-side checks (optional)
    if (!formData.title.trim()) return toast.error("Title is required");
    if (!formData.description.trim())
      return toast.error("Description is required");
    if (!formData.category.trim()) return toast.error("Category is required");
    if (!content.trim()) return toast.error("Blog content is required");

    setLoading(true);

    try {
      const fd = new FormData();
      fd.append("title", formData.title);
      fd.append("description", formData.description);
      fd.append("category", formData.category);
      fd.append("blogcontent", content);

      // ✅ matches your multer: .single("file")
      if (formData.image) fd.append("file", formData.image);

      const token = Cookies.get("token");

      const { data } = await axios.post<AddBlogResponse>(
        `${author_service}/api/v1/blog/new`,
        fd,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          // ✅ don't set Content-Type manually for FormData
        }
      );

      if (data?.success) {
        toast.success(data.message || "Blog added successfully");
        resetForm();
      } else {
        toast.error(data?.message || "Failed to add blog");
      }

      setTimeout(() => {
        fetchBlogs();
      }, 4000);
    } catch (err: any) {
      console.log("Add blog error:", err?.response?.data || err?.message);
      toast.error(err?.response?.data?.message || "error while adding blog..");
    } finally {
      setLoading(false);
    }
  };

  const [aiTitle, setAiTitle] = useState(false);

  const aiTitleResponse = async () => {
    try {
      setAiTitle(true);

      const { data } = await axios.post<any>(
        `${author_service}/api/v1/ai/title`,
        {
          text: formData.title,
        }
      );

      setFormData({ ...formData, title: data });
    } catch (error) {
      toast.error("problem while fetching from ai..");
      console.log(error);
    } finally {
      setAiTitle(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card>
        <CardHeader>
          <h2 className="text-2xl font-bold">Add new blog</h2>
        </CardHeader>

        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <Label>Title</Label>
            <div className="flex justify-center gap-2">
              <Input
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter blog title"
                className={
                  aiTitle ? "animate-pulse placeholder:opacity-60" : ""
                }
                required
              />
              {formData.title === "" ? (
                ""
              ) : (
                <Button
                  type="button"
                  onClick={aiTitleResponse}
                  disabled={aiTitle}
                >
                  <RefreshCw className={aiTitle ? "animate-spin" : ""} />
                </Button>
              )}
            </div>

            <Label>Description</Label>
            <div className="flex justify-center gap-2">
              <Input
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter blog description"
                required
              />
              <Button
                type="button"
                onClick={() => setFormData((p) => ({ ...p, description: "" }))}
                title="Clear description"
              >
                <RefreshCw />
              </Button>
            </div>

            <Label>Category</Label>
            <Select
              value={formData.category}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, category: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="select category" />
              </SelectTrigger>
              <SelectContent>
                {blogCategories.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div>
              <Label>Image Upload</Label>
              <Input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
              />
            </div>

            <div>
              <Label>Blog content</Label>
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-muted-foreground">
                  Paste your blog or type here. You can use rich text
                  formatting. Please add image after improving your grammar.
                </p>
                <Button type="button" size={"sm"}>
                  <RefreshCw size={16} />
                  <span className="ml-2">Fix Grammar</span>
                </Button>
              </div>

              {/* ✅ IMPORTANT: onChange updates content every time (no 2nd-submit bug) */}
              <JoditEditor
                ref={editor}
                value={content}
                config={config}
                tabIndex={1}
                onChange={(newContent: string) => setContent(newContent)}
              />
            </div>

            <Button className="w-full" type="submit" disabled={loading}>
              {loading ? "submitting..." : "submit"}
            </Button>

            <Button
              className="w-full"
              type="button"
              variant="outline"
              onClick={resetForm}
              disabled={loading}
            >
              Reset
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default BlogPage;
