import { BlogMdxFrontmatter } from "@/lib/blog-api";
import { formatDate2, stripMarkdown } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface FeaturedPostsProps {
  posts: (BlogMdxFrontmatter & { slug: string })[];
}

export function FeaturedPosts({ posts }: FeaturedPostsProps) {
  if (!posts || posts.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Không có bài viết nổi bật</p>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-6 mb-8">
      {posts.slice(0, 3).map((post) => (
        <FeaturedPostCard key={post.slug} {...post} />
      ))}
    </div>
  );
}

function FeaturedPostCard({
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
      <article className="bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer h-full flex flex-col">
        {/* Large Cover Image */}
        <div className="relative overflow-hidden bg-muted min-h-[200px] max-h-[280px] flex items-center justify-center">
          <Image
            src={cover}
            alt={title}
            width={400}
            height={240}
            quality={90}
            className="w-full max-h-[280px] object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Tags Overlay */}
          {tags && tags.length > 0 && (
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 text-xs font-medium bg-primary text-primary-foreground rounded-full shadow-sm">
                {tags[0]}
              </span>
            </div>
          )}

          {/* Featured Badge */}
          <div className="absolute top-4 right-4">
            <span className="px-2 py-1 text-xs font-medium bg-red-500 text-white rounded-full shadow-sm">
              Nổi bật
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col p-6">
          {/* Title */}
          <h3 className="text-xl font-bold text-foreground leading-tight mb-3 line-clamp-2 group-hover:text-primary transition-colors duration-200">
            {title}
          </h3>

          {/* Description */}
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-4 flex-1">
            {stripMarkdown(description)}
          </p>

          {/* Author & Date */}
          <div className="flex items-center gap-3 pt-4 border-t border-border mt-auto">
            <Avatar className="w-8 h-8">
              <AvatarImage src={authors[0]?.avatar} alt={authors[0]?.username} />
              <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                {authors[0]?.username?.slice(0, 2).toUpperCase() || 'TG'}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-medium text-foreground truncate">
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
