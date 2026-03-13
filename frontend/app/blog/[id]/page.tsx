"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Loading from "@/components/ui/loading";
import {
  Blog,
  User,
  author_service,
  blog_service,
  useAppData,
} from "@/context/appContext";
import axios from "axios";
import {
  Bookmark,
  BookmarkCheck,
  Delete,
  Edit,
  Trash2Icon,
  User2,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import toast from "react-hot-toast";

interface Comment {
  id: string;
  userid: string;
  comment: string;
  createdat: string;
  username: string;
}

const Blogpage = () => {
  const { isAuth, user, fetchBlogs, savedBlogs, getSavedBlogs } = useAppData();
  const { id } = useParams();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [author, setAuthor] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (savedBlogs && savedBlogs.some((b) => b.blogid === id)) {
      setSaved(true);
    } else {
      setSaved(false);
    }
  }, [savedBlogs, id]);

  async function saveBlog() {
    const token = Cookies.get("token");
    try {
      setLoading(true);

      const { data } = await axios.post<any>(
        `${blog_service}/api/v1/save/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success(data.message);
      setSaved(!saved);
      getSavedBlogs();
    } catch (error) {
      toast.error("Problem while saving block");
    } finally {
      setLoading(false);
    }
  }

  async function fetchComments() {
    try {
      setLoading(true);
      const { data } = await axios.get<any>(
        `${blog_service}/api/v1/comment/${id}`
      );
      console.log("comments :", data);

      setComments(data);
    } catch (error) {
      console.log("problem while fetching comments...");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchComments();
  }, [id]);

  const deleteComment = async (id: string) => {
    if (confirm("Confirm delete this comment?")) {
      try {
        setLoading(true);

        const token = Cookies.get("token");
        const { data } = await axios.delete<any>(
          `${blog_service}/api/v1/comment/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        toast.success(data.message);
        fetchComments();
      } catch (error) {
        toast.error("problem while deleting comment...");
      } finally {
        setLoading(false);
      }
    }
  };

  async function addComment() {
    try {
      setLoading(true);

      const token = Cookies.get("token");
      const { data } = await axios.post<any>(
        `${blog_service}/api/v1/comment/${id}`,
        { comment },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(data.message);
      setComment("");
      fetchComments();
    } catch (error) {
      toast.error("problem while adding comment...");
    } finally {
      setLoading(false);
    }
  }

  async function fetchSingleBlog() {
    try {
      setLoading(true);
      const { data } = await axios.get<any>(
        `${blog_service}/api/v1/blog/${id}`
      );
      setBlog(data.blog);
      setAuthor(data.author);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  async function deleteBlog() {
    if (confirm("Confirm delete this blog?")) {
      try {
        setLoading(true);

        const token = Cookies.get("token");
        const { data } = await axios.delete<any>(
          `${author_service}/api/v1/blog/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        toast.success(data.message);
        router.push("/blogs");
        setTimeout(() => {
          fetchBlogs();
        }, 3000);
      } catch (error) {
        toast.error("problem while deleting blog...");
      } finally {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    fetchSingleBlog();
  }, [id]);

  if (!blog) {
    return <Loading></Loading>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6 ">
      <Card>
        <CardHeader>
          <h1 className="text-3xl font-bold text-gray-900">{blog.title}</h1>
          <p className="text-gray-600 mt-2 flex items-center ">
            <Link
              className="flex items-center gap-2"
              href={`/profile/${author?._id}`}
            >
              <img
                src={author?.image}
                className="w-8 h-8 rounded-full"
                alt=""
              />
              {author?.name}
            </Link>
            {isAuth && (
              <Button
                variant={"ghost"}
                className="mx-3 cursor-pointer"
                size={"lg"}
                disabled={loading}
                onClick={saveBlog}
              >
                {saved ? <BookmarkCheck></BookmarkCheck> : <Bookmark />}
              </Button>
            )}

            {blog.author === user?._id && (
              <>
                <Button
                  className="cursor-pointer"
                  size={"sm"}
                  onClick={() => router.push(`/blog/edit/${id}`)}
                >
                  <Edit />
                </Button>
                <Button
                  className="cursor-pointer mx-2"
                  variant={"destructive"}
                  size={"sm"}
                  onClick={deleteBlog}
                  disabled={loading}
                >
                  <Trash2Icon />
                </Button>
              </>
            )}
          </p>
        </CardHeader>
        <CardContent>
          <img
            src={blog.image}
            alt=""
            className="w-full h-64 object-cover rounded-lg mb-4"
          ></img>
          <p className="text-lg text-gray-700 mb-4">{blog.description}</p>
          <div
            className="prose max-w-none"
            dangerouslySetInnerHTML={{ __html: blog.blogcontent }}
          />
        </CardContent>
      </Card>

      {isAuth && (
        <Card>
          <CardHeader>
            <h3 className="text-xl font-semibold">Leave a comment</h3>
          </CardHeader>
          <CardContent>
            <Label htmlFor="comment">
              Your Comment
              <Input
                id="comment"
                placeholder="Type your comment here"
                className="my-2"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <Button onClick={addComment} disabled={loading}>
                {loading ? "Adding comment..." : "Post Comment"}
              </Button>
            </Label>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <h3 className="text-lg font-medium">All comments</h3>
        </CardHeader>
        <CardContent>
          {comments && comments.length > 0 ? (
            <div>
              {comments.map((e, i) => {
                return (
                  <div
                    key={i}
                    className="border-b py-2 flex items-center gap-3"
                  >
                    <div>
                      <p className="font-semibold flex items-center gap-1">
                        <span className="user border border-gray-400 rounded-full p-1">
                          <User2></User2>
                        </span>
                        {e.username}
                      </p>
                      <p>{e.comment}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(e.createdat).toLocaleString()}
                      </p>
                    </div>
                    {e.userid === user?._id && (
                      <Button
                        onClick={() => deleteComment(e.id)}
                        variant={"destructive"}
                        disabled={loading}
                        className="cursor-pointer"
                      >
                        <Trash2Icon></Trash2Icon>
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p>No Comments yet..</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Blogpage;
