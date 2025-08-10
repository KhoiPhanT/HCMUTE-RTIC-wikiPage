import { fetchBlogsWithPagination } from "@/lib/blog-api";
import { Metadata } from "next";
import { BlogList } from "@/components/blog-list";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "RTICDocs - Blog",
};

export default async function BlogIndexPage() {
  let initialData;
  
  try {
    initialData = await fetchBlogsWithPagination(0, 10);
  } catch (error) {
    console.error("Error fetching initial blog data:", error);
    // Fallback data
    initialData = {
      blogs: [],
      pagination: {
        totalItems: 0,
        totalPages: 0,
        currentPage: 0,
        nextPage: null,
        prevPage: null
      }
    };
  }
  
  return (
    <div className="flex flex-col gap-1 sm:min-h-[91vh] min-h-[88vh] pt-2">
      <div className="mb-7 flex flex-col gap-2">
        <h1 className="sm:text-3xl text-2xl font-extrabold">
          The latest blogs of this product
        </h1>
        <p className="text-muted-foreground sm:text-[16.5px] text-[14.5px]">
          All the latest blogs and news, straight from the team.
        </p>
        <p className="text-sm text-muted-foreground">
          Total: {initialData.pagination.totalItems} posts
        </p>
      </div>
      
      <Suspense fallback={<BlogsSkeleton />}>
        <BlogList initialData={initialData} />
      </Suspense>
    </div>
  );
}

function BlogsSkeleton() {
  return (
    <div className="grid md:grid-cols-3 sm:grid-cols-2 grid-cols-1 sm:gap-8 gap-4 mb-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="border rounded-md p-5 min-h-[400px] animate-pulse">
          <div className="h-4 bg-muted rounded mb-4"></div>
          <div className="h-[180px] bg-muted rounded mb-4"></div>
          <div className="h-3 bg-muted rounded mb-2"></div>
          <div className="h-3 bg-muted rounded w-2/3"></div>
        </div>
      ))}
    </div>
  );
}


