import { ProjectSummary } from "@/lib/project-api";
import { formatDate2, stripMarkdown } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface FeaturedProject {
  posts: (ProjectSummary & { id: number })[];
}

export function FeaturedPosts({ posts }: FeaturedProject) {
  if (!posts || posts.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Không có dự án nổi bật</p>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-6 mb-8">
      {posts
      .filter((post) => Boolean(post.is_featured))
      .slice(0, 3)
      .map((post) => (
        <FeaturedPostCard key={post.id} {...post} />
      ))}
    </div>
  );
}

function FeaturedPostCard({
  id,
  name,
  type,
  thumbnail_url,
  status,
  is_public,
  is_featured,
  tags,
}: ProjectSummary & { id: number }) {
  return (
    <Link href={`/projects/${id}`} className="block">
      <article 
        className="
          group bg-card h-full rounded-xl border border-border overflow-hidden 
          shadow-md transition-all duration-300 
          hover:shadow-xl hover:-translate-y-2
        "
      >
        {/* Large Cover Image */}
        <div className="relative overflow-hidden bg-muted min-h-[200px] max-h-[280px] flex items-center justify-center">
          <Image
            src={thumbnail_url}
            alt={name}
            width={400}
            height={240}
            quality={90}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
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
          <h3 className="text-xl font-bold text-foreground leading-tight mb-3 line-clamp-2 group-hover:text-primary transition-colors duration-200">
            {name}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-4 flex-1">
            {stripMarkdown(type)}
          </p>
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-border mt-auto">
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-medium text-foreground truncate">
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
