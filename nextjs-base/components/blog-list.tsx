"use client";

import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Author,
  BlogMdxFrontmatter,
  BlogsResponse,
  fetchBlogsWithPagination,
} from "@/lib/blog-api";
import { formatDate2, stringToDate } from "@/lib/utils";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { BlogPagination } from "@/components/blog-pagination";
import { SimplePagination } from "@/components/simple-pagination";
import { BlogSearch } from "@/components/blog-search";

interface BlogListProps {
  initialData: BlogsResponse;
}

export function BlogList({ initialData }: BlogListProps) {
  const [blogsData, setBlogsData] = useState<BlogsResponse>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [currentSearch, setCurrentSearch] = useState("");
  const [currentTag, setCurrentTag] = useState("");

  // console.log("📊 BlogList received initialData:", initialData);

  const handlePageChange = async (page: number) => {
    console.log("🔄 handlePageChange called with page:", page);
    console.log("📊 Current state:", {
      currentPage: blogsData.pagination.currentPage,
      totalPages: blogsData.pagination.totalPages,
      loading
    });
    
    // Don't fetch if already loading
    if (loading) {
      console.log("⏳ Already loading, skipping...");
      return;
    }
    
    // Validate page number
    const validPage = Math.max(0, Math.min(page, blogsData.pagination.totalPages - 1));
    console.log("✅ Valid page:", validPage);
    
    if (validPage === blogsData.pagination.currentPage) {
      console.log("📍 Same page, no need to fetch");
      return; 
    }
    
    setLoading(true);
    setError("");
    
    try {
      console.log("🌐 Fetching page:", validPage);
      const newData = await fetchBlogsWithPagination(validPage, 10, currentSearch, currentTag);
      console.log("✅ Got new data:", newData.pagination);
      setBlogsData(newData);
    } catch (error) {
      console.error("❌ Error fetching page:", error);
      setError("Failed to load blogs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (search: string, tag: string) => {
    setCurrentSearch(search);
    setCurrentTag(tag);
    setLoading(true);
    setError("");
    try {
      const newData = await fetchBlogsWithPagination(0, 10, search, tag);
      setBlogsData(newData);
    } catch (error) {
      console.error("❌ Error searching blogs:", error);
      setError("Failed to search blogs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Tạm thời disable sorting để debug pagination
  // const sortedBlogs = blogsData.blogs.sort(
  //   (a, b) => stringToDate(b.date).getTime() - stringToDate(a.date).getTime()
  // );
  const sortedBlogs = blogsData.blogs; // API đã sort sẵn theo publishedAt

  return (
    <>
      {/* Debug controls - Only show in development */}
      {process.env.NODE_ENV === 'development' && (
        <div className="flex items-center gap-2 mb-4 p-3 bg-muted/20 rounded-lg">
          <span className="text-sm font-medium">Debug:</span>
          <Button 
            size="sm" 
            variant="outline" 
            onClick={() => handlePageChange(0)}
          >
            Go to Page 1
          </Button>
          <Button 
            size="sm" 
            variant="outline" 
            onClick={() => handlePageChange(1)}
          >
            Go to Page 2
          </Button>
          <span className="text-sm text-muted-foreground">
            Current: {blogsData.pagination.currentPage + 1}/{blogsData.pagination.totalPages}
          </span>
        </div>
      )}
      
      <BlogSearch onSearch={handleSearch} loading={loading} />
      
      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-md p-4 mb-6">
          <p className="text-destructive font-medium">⚠️ {error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="text-sm text-destructive hover:underline mt-2"
          >
            Click here to reload the page
          </button>
        </div>
      )}
      
      <div className="grid md:grid-cols-3 sm:grid-cols-2 grid-cols-1 sm:gap-6 gap-4 mb-8 auto-rows-fr">
        {loading ? (
          // Loading skeleton
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm animate-pulse h-full flex flex-col">
              {/* Image skeleton */}
              <div className="h-48 bg-muted"></div>
              
              {/* Content skeleton */}
              <div className="flex-1 flex flex-col p-6">
                {/* Title skeleton */}
                <div className="h-6 bg-muted rounded mb-3"></div>
                <div className="h-4 bg-muted rounded w-3/4 mb-4"></div>
                
                {/* Description skeleton */}
                <div className="space-y-2 mb-4 flex-1">
                  <div className="h-3 bg-muted rounded"></div>
                  <div className="h-3 bg-muted rounded"></div>
                  <div className="h-3 bg-muted rounded w-2/3"></div>
                </div>
                
                {/* Footer skeleton */}
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-muted rounded-full"></div>
                    <div className="space-y-1">
                      <div className="h-3 bg-muted rounded w-20"></div>
                      <div className="h-2 bg-muted rounded w-16"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : error ? (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground text-lg">Unable to load blogs</p>
            <p className="text-muted-foreground text-sm">Please check the console for more details</p>
          </div>
        ) : sortedBlogs.length > 0 ? (
          sortedBlogs.map((blog) => (
            <BlogCard {...blog} slug={blog.slug} key={blog.slug} />
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground text-lg">No blogs found</p>
            <p className="text-muted-foreground text-sm">
              {currentSearch || currentTag 
                ? "Try adjusting your search criteria" 
                : "No blogs are available at the moment"}
            </p>
          </div>
        )}
      </div>
      
      {!error && (
        <>
          <SimplePagination
            currentPage={blogsData.pagination.currentPage}
            totalPages={blogsData.pagination.totalPages}
            onPageChange={handlePageChange}
          />
          
          <div className="text-center text-sm text-muted-foreground mt-4">
            Showing {blogsData.blogs.length} of {blogsData.pagination.totalItems} posts
          </div>
        </>
      )}
    </>
  );
}

function BlogCard({
  date,
  title,
  description,
  slug,
  cover,
  authors,
  tags,
}: BlogMdxFrontmatter & { slug: string }) {
  return (
    <article className="group bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer h-full flex flex-col">
      {/* Image Container */}
      <div className="relative overflow-hidden">
        <Image
          src={cover}
          alt={title}
          width={400}
          height={200}
          quality={90}
          className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Tags Overlay */}
        {tags && tags.length > 0 && (
          <div className="absolute top-3 left-3 flex flex-wrap gap-1 max-w-[calc(100%-24px)]">
            {tags.slice(0, 2).map((tag, index) => (
              <span 
                key={index}
                className="px-2 py-1 text-xs font-medium bg-primary text-primary-foreground rounded-full shadow-sm"
              >
                {tag}
              </span>
            ))}
            {tags.length > 2 && (
              <span className="px-2 py-1 text-xs font-medium bg-secondary text-secondary-foreground rounded-full shadow-sm">
                +{tags.length - 2}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Content Container */}
      <div className="flex-1 flex flex-col p-6">
        {/* Title */}
        <h3 className="text-lg font-bold text-foreground leading-tight mb-3 line-clamp-2 group-hover:text-primary transition-colors duration-200">
          {title}
        </h3>

        {/* Description */}
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-4 flex-1">
          {description}
        </p>

        {/* Author & Date */}
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
          <div className="flex items-center gap-3">
            <AvatarGroup users={authors} />
            <div className="flex flex-col">
              <span className="text-sm font-medium text-foreground">
                {authors[0]?.username || 'Unknown Author'}
              </span>
              <time className="text-xs text-muted-foreground">
                {formatDate2(date)}
              </time>
            </div>
          </div>
          
          {/* Read More Indicator */}
          <div className="flex items-center text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <span className="mr-1">Read more</span>
            <svg className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Debug Info - Will be removed later */}
      <div className="px-6 pb-4">
        <p className="text-xs text-muted-foreground/60 italic">
          Slug: {slug} • Coming soon
        </p>
      </div>
    </article>
  );
}

function AvatarGroup({ users, max = 1 }: { users: Author[]; max?: number }) {
  const displayUsers = users.slice(0, max);
  const remainingUsers = Math.max(users.length - max, 0);

  return (
    <div className="flex items-center">
      {displayUsers.map((user, index) => (
        <Avatar
          key={user.username}
          className={`inline-block border-2 w-8 h-8 border-card ${
            index !== 0 ? "-ml-2" : ""
          }`}
        >
          <AvatarImage src={user.avatar} alt={user.username} />
          <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
            {user.username.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      ))}
      {remainingUsers > 0 && (
        <Avatar className="-ml-2 inline-block border-2 border-card w-8 h-8">
          <AvatarFallback className="text-xs font-semibold bg-secondary text-secondary-foreground">
            +{remainingUsers}
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
