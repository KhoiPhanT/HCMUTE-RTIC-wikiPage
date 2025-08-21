"use client";

import { useState, useEffect } from "react";
import { ProjectDetail, fetchProjectsWithPagination } from "@/lib/project-api";
import { formatDate2, stripMarkdown } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface RelatedPostsProps {
    currentId: number;
    currentTitle: string;
    currentTags?: string[];
}

export function RelatedPosts({currentId, currentTitle, currentTags }: RelatedPostsProps) {
  const [relatedPosts, setRelatedPosts] = useState<(ProjectDetail & { id: number })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRelatedPosts() {
      try {
        // Tạo search terms từ title và tags
        const titleWords = currentTitle
          .toLowerCase()
          .replace(/[^\w\sáàảãạăắằẳẵặâấầẩẫậéèẻẽẹêếềểễệíìỉĩịóòỏõọôốồổỗộơớờởỡợúùủũụưứừửữựýỳỷỹỵđ]/g, '')
          .split(/\s+/)
          .filter(word => word.length > 3)
          .slice(0, 3); // Lấy 3 từ quan trọng nhất

        const searchTerms = [...titleWords];
        if (currentTags && currentTags.length > 0) {
          searchTerms.push(...currentTags.slice(0, 2)); // Thêm 2 tags đầu tiên
        }

        // Thử search với từng term
        let allRelatedPosts: (ProjectDetail & { id: number })[] = [];
        
        for (const term of searchTerms) {
          try {
            const result = await fetchProjectsWithPagination(1, 10, term);
            // Lọc bỏ bài viết hiện tại
            const filteredPosts = result.projects.filter(post => post.id !== currentId);
            allRelatedPosts.push(...filteredPosts);
          } catch (error) {
            console.log(`No results for term: ${term}`);
          }
        }

        // Nếu không tìm thấy bài viết liên quan, lấy bài viết mới nhất
        if (allRelatedPosts.length === 0) {
          try {
            const result = await fetchProjectsWithPagination(1, 10);
            allRelatedPosts = result.projects.filter(post => post.id !== currentId);
          } catch (error) {
            console.error("Error fetching recent posts:", error);
          }
        }

        // Loại bỏ duplicate và lấy 3 bài viết đầu tiên
        const uniquePosts = allRelatedPosts.filter((post, index, self) => 
          index === self.findIndex(p => p.id === post.id)
        );

        setRelatedPosts(uniquePosts.slice(0, 3));
      } catch (error) {
        console.error("Error fetching related posts:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchRelatedPosts();
  }, [currentId, currentTitle, currentTags]);

  if (loading) {
    return <RelatedPostsSkeleton />;
  }

  if (relatedPosts.length === 0) {
    return null;
  }

  return (
    <section className="mt-12 pt-8 border-t">
      <h2 className="text-2xl font-bold mb-6">Dự án liên quan</h2>
      <div className="grid md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-6">
        {relatedPosts.map((post) => (
          <RelatedPostCard key={post.id} {...post} />
        ))}
      </div>
    </section>
  );
}

function RelatedPostCard({
  id,
  name,
  type,
  thumbnail_url,
  status,
  tags,
}: ProjectDetail & { id: number }) {
  return (
    <Link href={`/projects/${id}`} className="block">
      <article className="group bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer h-full flex flex-col">
        <div className="relative overflow-hidden">
          <Image
            src={thumbnail_url || "/placeholder.png"}
            alt={name}
            width={400}
            height={200}
            quality={90}
            className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>
        <div className="flex-1 flex flex-col p-6">
          <div className="flex items-center gap-2 mb-3">
            <h3 className="text-lg font-bold text-foreground leading-tight line-clamp-2 group-hover:text-primary transition-colors duration-200">
              {name}
            </h3>
            {tags && tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <p className="text-sm text-muted-foreground">Loại: {type}</p>


          <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
            <div className="flex flex-col">
              <span className="text-sm font-medium text-foreground">
                {status}
              </span>
            </div>

            <div className="flex items-center text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <span className="mr-1">Xem chi tiết</span>
              <svg
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </div>
          </div>
        </div>
      </article>

    </Link>
  );
}

function RelatedPostsSkeleton() {
  return (
    <section className="mt-12 pt-8 border-t">
      <h2 className="text-2xl font-bold mb-6">Dự án liên quan</h2>
      <div className="grid md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-card border border-border rounded-lg overflow-hidden shadow-sm animate-pulse">
            {/* Image skeleton */}
            <div className="h-36 bg-muted"></div>
            
            {/* Content skeleton */}
            <div className="p-4 space-y-3">
              {/* Title skeleton */}
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-full"></div>
                <div className="h-4 bg-muted rounded w-3/4"></div>
              </div>
              
              {/* Description skeleton */}
              <div className="space-y-2">
                <div className="h-3 bg-muted rounded"></div>
                <div className="h-3 bg-muted rounded w-2/3"></div>
              </div>
              
              {/* Author skeleton */}
              <div className="flex items-center gap-2 pt-3 border-t border-border">
                <div className="w-6 h-6 bg-muted rounded-full"></div>
                <div className="space-y-1">
                  <div className="w-16 h-3 bg-muted rounded"></div>
                  <div className="w-12 h-2 bg-muted rounded"></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
