"use client";

import { useState} from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Author,
  BlogsResponse,
  fetchBlogsWithPagination,
  BlogWithSlug,
} from "@/lib/blog-api";
import { formatDate2, stringToDate, stripMarkdown } from "@/lib/utils";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";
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


  const handlePageChange = async (page: number) => {
    // Không fetch nếu đang loading
    if (loading) {
      return;
    }
    
    // Validate số trang (1-based)
    const validPage = Math.max(1, Math.min(page, blogsData.pagination.totalPages));
    
    if (validPage === blogsData.pagination.currentPage) {
      return; 
    }
    
    setLoading(true);
    setError("");
    
    try {
      const newData = await fetchBlogsWithPagination(validPage, 10, currentSearch, currentTag);
      console.log("newData", newData);
      // const BlogTag = await fetchTagsForBlog(newData.id);
      setBlogsData(newData);
    } catch (error) {
      console.error("Lỗi khi tải trang:", error);
      setError("Không thể tải bài viết. Vui lòng thử lại.");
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
      const newData = await fetchBlogsWithPagination(1, 10, search, tag);
      setBlogsData(newData);
    } catch (error) {
      console.error("Lỗi khi tìm kiếm:", error);
      setError("Không thể tìm kiếm bài viết. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };
  
  // API đã sắp xếp theo ngày xuất bản
  const sortedBlogs = blogsData.blogs;
  console.log("sortedBlogs",sortedBlogs);

  return (
    <>

      
      <BlogSearch onSearch={handleSearch} loading={loading} />
      
      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-md p-4 mb-6">
          <p className="text-destructive font-medium">⚠️ {error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="text-sm text-destructive hover:underline mt-2"
          >
            Nhấn để tải lại trang
          </button>
        </div>
      )}
      
      <div className="space-y-0 mb-8">
        {loading ? (
          // Loading skeleton
          Array.from({ length: 6 }).map((_, i) => (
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
          ))
        ) : error ? (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground text-lg">Không thể tải bài viết</p>
            <p className="text-muted-foreground text-sm">Vui lòng kiểm tra kết nối internet và thử lại</p>
          </div>
        ) : sortedBlogs.length > 0 ? (
          sortedBlogs.map((blog) => (
            <BlogCard {...blog} key={blog.slug} />
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground text-lg">Không tìm thấy bài viết</p>
            <p className="text-muted-foreground text-sm">
              {currentSearch || currentTag 
                ? "Thử điều chỉnh từ khóa tìm kiếm" 
                : "Hiện tại chưa có bài viết nào"}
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
            Hiển thị {blogsData.blogs.length} trong {blogsData.pagination.totalItems} bài viết
          </div>
        </>
      )}
    </>
  );
}

function BlogCard(props: BlogWithSlug) {
  const {  date, title, description, slug, cover, authors, tags } = props;
  return (
    <Link href={`/blog/${slug}`} className="block">
      <article className="group border-b border-border py-6 hover:bg-muted/30 transition-colors duration-200 cursor-pointer">
        <div className="flex gap-4">
          {/* Thumbnail Image */}
          <div className="flex-shrink-0">
            <Image
              src={cover}
              alt={title}
              width={120}
              height={80}
              quality={90}
              className="w-[120px] h-[80px] object-cover rounded-lg"
            />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Category and Reading Time */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
              {tags?.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary"
                  >
                    {tag}
                  </span>
                ))}
                <span className="text-xs text-muted-foreground">
                  {Math.ceil(description.length / 200)} phút đọc
                </span>
              </div>
              <button className="text-muted-foreground hover:text-foreground transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
              </button>
            </div>

            {/* Title */}
            <h3 className="text-lg font-bold text-foreground leading-tight mb-2 line-clamp-2 group-hover:text-primary transition-colors duration-200">
              {title}
            </h3>

            {/* Description */}
            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-3">
              {stripMarkdown(description)}
            </p>

            {/* Author and Engagement */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Avatar className="w-6 h-6">
                  <AvatarImage src={authors[0]?.avatar} alt={authors[0]?.username} />
                  <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                    {authors[0]?.username?.slice(0, 2).toUpperCase() || 'TG'}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-foreground">
                  {authors[0]?.username || 'Tác giả'}
                </span>
                <time className="text-xs text-muted-foreground">
                  {formatDate2(date)}
                </time>
              </div>
              
              {/* Engagement Metrics */}
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                  </svg>
                  <span>0</span>
                </div>
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <span>0</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
