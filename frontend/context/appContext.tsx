"use client";

import React, {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import Cookies from "js-cookie";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { GoogleOAuthProvider } from "@react-oauth/google";

export const user_service = "https://user-service2-wafo.onrender.com";
export const author_service = "https://author-service-pyo9.onrender.com";
export const blog_service = "https://blog-service-iqod.onrender.com";

export const blogCategories = [
  "Technology",
  "Health",
  "Finance",
  "Travel",
  "Education",
  "Entertainment",
  "Study",
];

export interface User {
  _id: string;
  name: string;
  email: string;
  image: string;
  instagram?: string;
  facebook?: string;
  linkedin?: string;
  bio?: string;
}

export interface Blog {
  id: string;
  title: string;
  description: string;
  blogcontent: string;
  image: string;
  category: string;
  author: string;
  createdAt: string;
}

export interface savedBlogType {
  id: string;
  userid: string;
  blogid: string;
  createdAt: string;
}

type MeResponse = {
  success: boolean;
  user: User;
};

interface AppContextType {
  user: User | null;
  loading: boolean;
  isAuth: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  setIsAuth: React.Dispatch<React.SetStateAction<boolean>>;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  logoutUser: () => Promise<void>;
  blogs: Blog[] | null;
  blogLoading: boolean;
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  category: string;
  setCategory: React.Dispatch<React.SetStateAction<string>>;
  fetchBlogs: () => Promise<void>;
  savedBlogs: savedBlogType[] | null;
  getSavedBlogs: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuth, setIsAuth] = useState(false);
  const [loading, setLoading] = useState(true);
  const [blogLoading, setBlogLoading] = useState(true);
  const [blogs, setBlogs] = useState<Blog[] | null>(null);

  const [category, setCategory] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [savedBlogs, setSavedBlogs] = useState<savedBlogType[] | null>(null);

  async function getSavedBlogs() {
    const token = Cookies.get("token");
    try {
      const { data } = await axios.get<any>(
        `${blog_service}/api/v1/blog/saved/all`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setSavedBlogs(data);
    } catch (error) {
      console.error(error);
    }
  }

  async function fetchUser() {
    try {
      const token = Cookies.get("token");
      if (!token) {
        setUser(null);
        setIsAuth(false);
        return;
      }

      // ✅ API returns { success, user }
      const { data } = await axios.get<MeResponse>(
        `${user_service}/api/v1/me`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log("data inside fetchUser :", data);

      // ✅ store only user object in context
      setUser(data.user);
      setIsAuth(true);
    } catch (error) {
      console.log(error);
      setUser(null);
      setIsAuth(false);
    } finally {
      setLoading(false);
    }
  }

  async function fetchBlogs() {
    setBlogLoading(true);
    try {
      const { data } = await axios.get<any>(
        `${blog_service}/api/v1/blog/all?searchQuery=${searchQuery}&&category=${category}`
      );
      if (Array.isArray(data)) {
        // response came from redis
        setBlogs(data);
      } else {
        // response came from db
        setBlogs(data?.blogs ?? []);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setBlogLoading(false);
    }
  }

  async function logoutUser() {
    Cookies.remove("token");
    setUser(null);
    setIsAuth(false);

    toast.success("user logged out");
  }

  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
    fetchBlogs();
    getSavedBlogs();
  }, [searchQuery, category]);

  return (
    <AppContext.Provider
      value={{
        user,
        isAuth,
        loading,
        setIsAuth,
        setLoading,
        setUser,
        logoutUser,
        blogs,
        blogLoading,
        category,
        setCategory,
        searchQuery,
        setSearchQuery,
        fetchBlogs,
        savedBlogs,
        getSavedBlogs,
      }}
    >
      <GoogleOAuthProvider clientId="374362761156-65g7d9f7nv28jg13df9214s6r4nk3q56.apps.googleusercontent.com">
        {children}
        <Toaster />
      </GoogleOAuthProvider>
    </AppContext.Provider>
  );
};

export const useAppData = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppData must be used within AppProvider...");
  }
  return context;
};
