"use client";

import BlogCard from "@/components/blogCard";
import Loading from "@/components/ui/loading";
import { useAppData } from "@/context/appContext";

const savedBlogs = () => {
  const { blogs, savedBlogs } = useAppData();

  console.log("saved blogs", savedBlogs);

  if (!blogs || !savedBlogs) {
    return <Loading></Loading>;
  }

  const filteredBlogs = blogs.filter((blog) =>
    savedBlogs.some((saved) => saved.blogid === blog.id.toString())
  );

  console.log("filter blogs", filteredBlogs);

  return (
    <div className="container mx-auto px-4 ">
      <h1 className="text-3xl font-bold mt-2">Saved Blogs</h1>
      <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {filteredBlogs.length > 0 ? (
          filteredBlogs.map((e, i) => {
            return (
              <BlogCard
                key={i}
                image={e.image}
                title={e.title}
                description={e.description}
                id={e.id}
                time={e.createdAt}
              ></BlogCard>
            );
          })
        ) : (
          <p>No Saved Blogs Yet!</p>
        )}
      </div>
    </div>
  );
};

export default savedBlogs;
