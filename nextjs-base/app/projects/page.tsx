import { fetchProjectsWithPagination } from "@/lib/project-api";
import { Metadata } from "next";
import { ProjectList } from "@/components/project-list";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "RTICWIKI - Project",
};

export default async function ProjectIndexPage() {
  let initialData;
  
  try {
    initialData = await fetchProjectsWithPagination(1, 10);
  } catch (error) {
    console.error("Lỗi khi tải dữ liệu project ban đầu:", error);
    // Fallback data
    initialData = {
      projects: [],
      pagination: {
        totalItems: 0,
        totalPages: 0,
        currentPage: 1,
        nextPage: null,
        prevPage: null
      }
    };
  }
  
  return (
    <div className="container mx-auto px-4 flex flex-col gap-1 sm:min-h-[91vh] min-h-[88vh] pt-2">
      <div className="mb-7 flex flex-col gap-2">
        <h1 className="sm:text-3xl text-2xl font-extrabold">
          Dự án mới nhất
        </h1>
        <p className="text-muted-foreground sm:text-[16.5px] text-[14.5px]">
          Tất cả Dự án và tin tức mới nhất từ đội ngũ của chúng tôi.
        </p>
       
      </div>
      
      <Suspense fallback={<BlogsSkeleton />}>
        <ProjectList initialData={initialData} />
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


