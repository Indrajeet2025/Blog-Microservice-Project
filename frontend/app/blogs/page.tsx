"use client";
import { Button } from "@/components/ui/button";
import Loading from "@/components/ui/loading";
import { Filter } from "lucide-react";
import React from "react";
import { useSidebar } from "@/components/ui/sidebar";
import { useAppData } from "@/context/appContext";
import BlogCard from "@/components/blogCard";
const Blogs = () => {
  const { toggleSidebar } = useSidebar();
  const { loading, blogLoading, blogs } = useAppData();
  console.log("blogs ::", blogs);
  return (
    <div>
      {" "}
      {loading ? (
        <Loading />
      ) : (
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center my-5">
            <h1 className="text-3xl font-bold">Latest Blogs</h1>
            <Button
              onClick={toggleSidebar}
              className="flex cursor-pointer items-center gap-2 px-4 bg-primary text-white hover:bg-gray-600 "
            >
              <Filter size={18}></Filter>
              <span>Filter Blogs</span>
            </Button>
          </div>
          {blogLoading ? (
            <Loading />
          ) : (
            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {blogs?.length === 0 && <p>No blogs yet..</p>}
              {blogs &&
                blogs.map((e, i) => {
                  return (
                    <BlogCard
                      key={i}
                      image={e.image}
                      title={e.title}
                      description={e.description}
                      id={e.id}
                      time={e.createdAt}
                    />
                  );
                })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Blogs;
