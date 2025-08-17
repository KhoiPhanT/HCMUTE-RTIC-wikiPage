"use client";

import { useState, useEffect } from "react";
import { BlogMdxFrontmatter, fetchBlogsWithPagination } from "@/lib/blog-api";
import { formatDate2, stripMarkdown } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface RelatedPostsProps {
  currentSlug: string;
  currentTitle: string;
  currentTags?: string[];
}

export function RelatedPosts({ currentSlug, currentTitle, currentTags }: RelatedPostsProps) {
  const [relatedPosts, setRelatedPosts] = useState<(BlogMdxFrontmatter & { slug: string })[]>([]);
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
        let allRelatedPosts: (BlogMdxFrontmatter & { slug: string })[] = [];
        
        for (const term of searchTerms) {
          try {
            const result = await fetchBlogsWithPagination(1, 10, term);
            // Lọc bỏ bài viết hiện tại
            const filteredPosts = result.blogs.filter(post => post.slug !== currentSlug);
            allRelatedPosts.push(...filteredPosts);
          } catch (error) {
            console.log(`No results for term: ${term}`);
          }
        }

        // Nếu không tìm thấy bài viết liên quan, lấy bài viết mới nhất
        if (allRelatedPosts.length === 0) {
          try {
            const result = await fetchBlogsWithPagination(1, 10);
            allRelatedPosts = result.blogs.filter(post => post.slug !== currentSlug);
          } catch (error) {
            console.error("Error fetching recent posts:", error);
          }
        }

        // Loại bỏ duplicate và lấy 3 bài viết đầu tiên
        const uniquePosts = allRelatedPosts.filter((post, index, self) => 
          index === self.findIndex(p => p.slug === post.slug)
        );

        setRelatedPosts(uniquePosts.slice(0, 3));
      } catch (error) {
        console.error("Error fetching related posts:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchRelatedPosts();
  }, [currentSlug, currentTitle, currentTags]);

  if (loading) {
    return <RelatedPostsSkeleton />;
  }

  if (relatedPosts.length === 0) {
    return null;
  }

  return (
    <section className="mt-12 pt-8 border-t">
      <h2 className="text-2xl font-bold mb-6">Bài viết liên quan</h2>
      <div className="grid md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-6">
        {relatedPosts.map((post) => (
          <RelatedPostCard key={post.slug} {...post} />
        ))}
      </div>
    </section>
  );
}

function RelatedPostCard({
  title,
  description,
  slug,
  cover,
  authors,
  date,
  tags,
}: BlogMdxFrontmatter & { slug: string }) {
  return (
    <Link href={`/blog/${slug}`} className="block group">
      <article className="bg-card border border-border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer h-full flex flex-col">
        {/* Cover Image */}
        <div className="relative overflow-hidden bg-muted">
          <Image
            src={cover}
            alt={title}
            width={300}
            height={180}
            quality={80}
            className="w-full h-36 object-contain transition-transform duration-300 group-hover:scale-105"
          />
          {tags && tags.length > 0 && (
            <div className="absolute top-2 left-2">
              <span className="px-2 py-1 text-xs font-medium bg-primary text-primary-foreground rounded-full shadow-sm">
                {tags[0]}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col p-4">
          {/* Title */}
          <h3 className="text-base font-bold text-foreground leading-tight mb-2 line-clamp-2 group-hover:text-primary transition-colors duration-200">
            {title}
          </h3>

          {/* Description */}
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-3 flex-1">
            {stripMarkdown(description)}
          </p>

          {/* Author & Date */}
          <div className="flex items-center gap-2 pt-3 border-t border-border mt-auto">
            <Avatar className="w-6 h-6">
              <AvatarImage src={authors[0]?.avatar} alt={authors[0]?.username} />
              <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                {authors[0]?.username?.slice(0, 2).toUpperCase() || 'TG'}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-medium text-foreground truncate">
                {authors[0]?.username || 'Tác giả'}
              </span>
              <time className="text-xs text-muted-foreground">
                {formatDate2(date)}
              </time>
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
      <h2 className="text-2xl font-bold mb-6">Bài viết liên quan</h2>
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
