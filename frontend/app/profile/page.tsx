"use client";

import React, { useRef, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import toast from "react-hot-toast";

import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppData, user_service } from "@/context/appContext";
import Loading from "@/components/ui/loading";
import { Facebook, Instagram, Linkedin } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { redirect, useRouter } from "next/navigation";

type UpdateResponse = {
  success: boolean;
  message: string;
  token: string;
  user: {
    _id: string;
    name: string;
    email: string;
    image: string;
    instagram?: string;
    facebook?: string;
    linkedin?: string;
    bio?: string;
  };
};

const ProfilePage = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const { user, setUser, logoutUser } = useAppData();

  if (!user) return redirect("/login");
  const logoutHandler = () => {
    logoutUser();
  };

  const [open, setOpen] = useState(false);
  const router = useRouter();

  console.log("user coming from app data", user);
  console.log("username coming from app data", user?.name);

  const [formData, setFormData] = useState({
    name: user?.name || "",
    instagram: user?.instagram || "",
    facebook: user?.facebook || "",
    linkedin: user?.linkedin || "",
    bio: user?.bio || "",
  });

  console.log("initially formData", formData);

  const openEdit = () => {
    if (!user) return;

    setFormData({
      name: user.name || "",
      instagram: user.instagram || "",
      facebook: user.facebook || "",
      linkedin: user.linkedin || "",
      bio: user.bio || "",
    });

    setOpen(true);
  };

  const changeHandler = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formdata = new FormData();
    formdata.append("file", file); // ✅ must match multer.single("file")

    try {
      setLoading(true);

      const token = Cookies.get("token");
      if (!token) {
        toast.error("Token missing. Please login again.");
        return;
      }

      const { data } = await axios.put<UpdateResponse>(
        `${user_service}/api/v1/user/update/pic`,
        formdata,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(data.message);

      // ✅ store new token
      Cookies.set("token", data.token, {
        expires: 5,
        secure: true,
        path: "/",
      });

      // ✅ update user in context so UI updates instantly
      setUser((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          image: data.user.image,
        };
      });

      // ✅ reset input (so selecting same file again triggers onChange)
      e.target.value = "";
    } catch (error: any) {
      console.log(error);
      toast.error(error?.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async () => {
    try {
      setLoading(true);
      const token = Cookies.get("token");
      const { data } = await axios.put<UpdateResponse>(
        `${user_service}/api/v1/user/update`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(data.message);
      // ✅ store new token
      Cookies.set("token", data.token, {
        expires: 5,
        secure: true,
        path: "/",
      });

      // ✅ update user in context so UI updates instantly
      setUser(data.user);
      setOpen(false);
    } catch (error: any) {
      console.log(error);
      toast.error(error?.response?.data?.message || "Update user failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen p-4">
      {loading ? (
        <Loading />
      ) : (
        <Card className="w-full max-w-xl shadow-lg border rounded-2xl p-6">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-semibold">Profile</CardTitle>
          </CardHeader>

          <CardContent className="flex flex-col items-center space-y-4">
            <Avatar
              onClick={() => inputRef.current?.click()}
              className={`w-28 h-28 border-4 border-gray-200 shadow-md cursor-pointer ${
                loading ? "opacity-60 pointer-events-none" : ""
              }`}
              title="Click to change profile picture"
            >
              <AvatarImage src={user?.image || ""} alt="profile-pic" />

              <input
                type="file"
                className="hidden"
                accept="image/*"
                ref={inputRef}
                onChange={changeHandler}
              />

              {loading && <p className="text-sm text-gray-500">Uploading...</p>}
            </Avatar>

            <div className="w-full space-y-2 text-center">
              <label className="font-medium">Name</label>
              <p>{user?.name}</p>
            </div>

            {user?.bio && (
              <div className="w-full space-y-2 text-center">
                <label className="font-medium">Bio</label>
                <p>{user.bio}</p>
              </div>
            )}

            <div className="flex gap-4 mt-3">
              {user?.instagram && (
                <a
                  href={user.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Instagram className="text-pink-500 text-2xl" />
                </a>
              )}

              {user?.facebook && (
                <a
                  href={user.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Facebook className="text-blue-500 text-2xl" />
                </a>
              )}

              {user?.linkedin && (
                <a
                  href={user.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Linkedin className="text-blue-700 text-2xl" />
                </a>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-6 w-full justify-center">
              <Button onClick={logoutHandler}>Logout</Button>
              <Button
                onClick={() => {
                  return router.push("/blog/new");
                }}
              >
                Add Blog
              </Button>

              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button variant={"outline"} onClick={openEdit}>
                    Edit
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Edit Profile</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-3">
                    <div>
                      <Label>Name</Label>
                      <Input
                        className="mt-2"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                      ></Input>
                    </div>
                    <div>
                      <Label>Bio</Label>
                      <Input
                        className="mt-2"
                        value={formData.bio}
                        onChange={(e) =>
                          setFormData({ ...formData, bio: e.target.value })
                        }
                      ></Input>
                    </div>
                    <div>
                      <Label>Instagram</Label>
                      <Input
                        className="mt-2"
                        value={formData.instagram}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            instagram: e.target.value,
                          })
                        }
                      ></Input>
                    </div>
                    <div>
                      <Label>Facebook</Label>
                      <Input
                        className="mt-2"
                        value={formData.facebook}
                        onChange={(e) =>
                          setFormData({ ...formData, facebook: e.target.value })
                        }
                      ></Input>
                    </div>
                    <div>
                      <Label>LinkedIn</Label>
                      <Input
                        className="mt-2"
                        value={formData.linkedin}
                        onChange={(e) =>
                          setFormData({ ...formData, linkedin: e.target.value })
                        }
                      ></Input>
                    </div>

                    <Button className="w-full mt-4" onClick={handleFormSubmit}>
                      Save
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ProfilePage;
