"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "./button";
import { CircleUserRoundIcon, LogIn, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppData } from "@/context/appContext";

const Navbar = () => {
  const { loading, isAuth } = useAppData();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-white shadow-md p-4 z-50">
      <div className="container mx-auto flex justify-between items-center ">
        <Link href={"/blogs"} className="text-xl font-bold text-gray-900">
          The Reading Retreat
        </Link>
        <div className="md:hidden">
          <Button variant={"ghost"} onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6"></Menu>
            )}
          </Button>
        </div>
        <ul className="hidden md:flex justify-center items-center space-x-6 text-gray-700 ">
          <Link href={"/blogs"} className="hover:text-blue-500 ">
            Home
          </Link>
          {isAuth && (
            <Link href={"/blog/saved"} className="hover:text-blue-500 ">
              Saved Blogs
            </Link>
          )}
          {loading ? (
            ""
          ) : isAuth ? (
            <Link href={"/profile"} className="hover:text-blue-500 ">
              <CircleUserRoundIcon />
            </Link>
          ) : (
            <Link href={"/login"} className="hover:text-blue-500 ">
              <LogIn />
            </Link>
          )}
        </ul>
      </div>
      <div
        className={cn(
          "md:hidden overflow transition-all duration-300 ease-in-out",
          isOpen ? "max-h-40 opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <ul className="flex flex-col justify-center items-center space-y-4 p-4 text-gray-700 bg-white shadow-md">
          <Link href={"/"} className="hover:text-blue-500 ">
            Home
          </Link>
          {isAuth && (
            <Link href={"/blog/saved"} className="hover:text-blue-500 ">
              Saved Blogs
            </Link>
          )}
          {loading ? (
            ""
          ) : isAuth ? (
            <Link href={"/profile"} className="hover:text-blue-500 ">
              <CircleUserRoundIcon />
            </Link>
          ) : (
            <Link href={"/login"} className="hover:text-blue-500 ">
              <LogIn />
            </Link>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
