import { fetchBlogsWithPagination } from "@/lib/blog-api";
import { Metadata } from "next";
import { BlogList } from "@/components/blog-list";
import { FeaturedPosts } from "@/components/featured-posts";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "RTICWiki - Blog",
};


export default async function BlogIndexPage() {
  let featuredData;
  let recentData;
  
  try {
    // Lấy tất cả bài viết
    const allPosts = await fetchBlogsWithPagination(1, 10);
    console.log("allPosts", allPosts);
    
    // Lấy 3 bài viết đầu tiên làm featured posts
    featuredData = {
      ...allPosts,
      blogs: allPosts.blogs.slice(0, 3)
    };
    
    // Dùng cùng data cho recent posts (sẽ có pagination)
    recentData = allPosts;
  } catch (error) {
    console.error("Lỗi khi tải dữ liệu blog ban đầu:", error);
    // Fallback data
    const fallbackData = {
      blogs: [],
      pagination: {
        totalItems: 0,
        totalPages: 0,
        currentPage: 1,
        nextPage: null,
        prevPage: null
      }
    };
    featuredData = fallbackData;
    recentData = fallbackData;
  }


  return (
    <div className="flex flex-col gap-8 sm:min-h-[91vh] min-h-[88vh] pt-2">
      {/* Featured Posts Section */}
      <section>
        <div className="mb-6 flex flex-col gap-2">
          <h1 className="sm:text-3xl text-2xl font-extrabold">
            Bài viết nổi bật
          </h1>
          <p className="text-muted-foreground sm:text-[16.5px] text-[14.5px]">
            Những bài viết được quan tâm nhất trên RTICWIKI.
          </p>
        </div>
        
        <Suspense fallback={<FeaturedPostsSkeleton />}>
          <FeaturedPosts posts={featuredData.blogs} />
        </Suspense>
      </section>

      {/* Recent Posts Section */}
      <section>
        <div className="mb-6 flex flex-col gap-2">
          <h2 className="sm:text-2xl text-xl font-bold">
            Bài viết mới nhất
          </h2>
          <p className="text-muted-foreground sm:text-[16.5px] text-[14.5px]">
            Tất cả bài viết và tin tức mới nhất từ đội ngũ của chúng tôi.
          </p>
        </div>
        
        <Suspense fallback={<BlogsSkeleton />}>
          <BlogList initialData={recentData} />
        </Suspense>
      </section>
    </div>
  );
}

function FeaturedPostsSkeleton() {
  return (
    <div className="grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-6 mb-8">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm animate-pulse">
          {/* Large image skeleton */}
          <div className="h-48 bg-muted"></div>
          
          {/* Content skeleton */}
          <div className="p-6 space-y-4">
            {/* Category skeleton */}
            <div className="w-20 h-5 bg-muted rounded-full"></div>
            
            {/* Title skeleton */}
            <div className="space-y-2">
              <div className="h-6 bg-muted rounded w-full"></div>
              <div className="h-6 bg-muted rounded w-3/4"></div>
            </div>
            
            {/* Description skeleton */}
            <div className="space-y-2">
              <div className="h-4 bg-muted rounded"></div>
              <div className="h-4 bg-muted rounded"></div>
              <div className="h-4 bg-muted rounded w-2/3"></div>
            </div>
            
            {/* Author skeleton */}
            <div className="flex items-center gap-3 pt-4 border-t border-border">
              <div className="w-8 h-8 bg-muted rounded-full"></div>
              <div className="space-y-1">
                <div className="w-20 h-4 bg-muted rounded"></div>
                <div className="w-16 h-3 bg-muted rounded"></div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function BlogsSkeleton() {
  return (
    <div className="space-y-0 mb-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="border-b border-border py-6 animate-pulse">
          <div className="flex gap-4">
            {/* Image skeleton */}
            <div className="flex-shrink-0">
              <div className="w-[120px] h-[80px] bg-muted rounded-lg"></div>
            </div>
            
            {/* Content skeleton */}
            <div className="flex-1 space-y-3">
              {/* Category and reading time skeleton */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-16 h-5 bg-muted rounded-full"></div>
                  <div className="w-20 h-4 bg-muted rounded"></div>
                </div>
                <div className="w-4 h-4 bg-muted rounded"></div>
              </div>
              
              {/* Title skeleton */}
              <div className="space-y-2">
                <div className="h-5 bg-muted rounded w-3/4"></div>
                <div className="h-5 bg-muted rounded w-1/2"></div>
              </div>
              
              {/* Description skeleton */}
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded"></div>
                <div className="h-4 bg-muted rounded w-2/3"></div>
              </div>
              
              {/* Author and engagement skeleton */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-muted rounded-full"></div>
                  <div className="w-20 h-4 bg-muted rounded"></div>
                  <div className="w-16 h-3 bg-muted rounded"></div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-8 h-4 bg-muted rounded"></div>
                  <div className="w-8 h-4 bg-muted rounded"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}


