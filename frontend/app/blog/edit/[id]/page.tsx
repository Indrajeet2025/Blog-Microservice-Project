"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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
  blog_service,
  useAppData,
  blogCategories,
} from "@/context/appContext";

import { useParams, useRouter } from "next/navigation";

type AddBlogResponse = {
  success: boolean;
  message: string;
  blog: any;
};

const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

type FormState = {
  title: string;
  description: string;
  category: string;
  image: File | null;
};

const EditBlog = () => {
  const editor = useRef<any>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const router = useRouter();

  const { fetchBlogs } = useAppData();

  const { id } = useParams();

  const [content, setContent] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const [existingImage, setExistingImage] = useState(null);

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

  useEffect(() => {
    const fetchBlog = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get<any>(
          `${blog_service}/api/v1/blog/${id}`
        );
        const blog = data.blog;
        const author = data.author;
        setFormData({
          title: blog.title,
          description: blog.description,
          category: blog.category,
          image: null,
        });
        setContent(blog.blogcontent || "");
        setExistingImage(blog.image);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchBlog();
    }
  }, [id]);

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    if (formData.title.trim()) return toast.error("Title is required");
    if (!formData.description.trim())
      return toast.error("Description is required");
    if (!formData.category.trim()) return toast.error("Category is required");
    if (!content.trim()) return toast.error("Blog content is required");
    try {
      setLoading(true);

      const token = Cookies.get("token");

      console.log("printing form edit blog token:", token);

      const submitData = new FormData();
      submitData.append("title", formData.title);
      submitData.append("description", formData.description);
      submitData.append("category", formData.category);
      submitData.append("blogcontent", content);

      if (formData.image) {
        submitData.append("file", formData.image);
      }

      const { data } = await axios.put(
        `${author_service}/api/v1/blog/${id}`,
        submitData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("updated blog:", data);
      toast.success("blog updated..");
      router.push(`/blog/${id}`);
      fetchBlogs();
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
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
                // className={
                //   aiTitle ? "animate-pulse placeholder:opacity-60" : ""
                // }
                required
              />

              <Button
                type="button"
                onClick={() => setFormData((p) => ({ ...p, title: "" }))}
              >
                <RefreshCw />
              </Button>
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
            <div>EditBlog</div>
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
              {existingImage && !formData.image && (
                <img
                  src={existingImage}
                  className="w-40 h-40 object-cover rouded mb-2"
                ></img>
              )}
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

export default EditBlog;
