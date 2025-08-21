import { Typography } from "@/components/typography";
import { buttonVariants } from "@/components/ui/button";
import {
  Author,
  fetchBlogDetail,
  fetchBlogFrontmatter,
  fetchBlogSlugs
} from "@/lib/blog-api";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDate } from "@/lib/utils";
import Image from "next/image";
import MarkdownRenderer from "@/components/markdown-renderer";
import { RelatedPosts } from "@/components/related-posts";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata(props: PageProps) {
  const params = await props.params;
  const { slug } = params;
  try {
    const res = await fetchBlogFrontmatter(slug);
    if (!res) return {};
    const { title, description } = res;
    return {
      title,
      description,
    };
  } catch (error) {
    console.error("Error fetching blog frontmatter:", error);
    return {};
  }
}

export async function generateStaticParams() {
  try {
    const slugs = await fetchBlogSlugs();
    return slugs.map((slug) => ({ slug }));
  } catch (error) {
    console.error("Error fetching blog slugs:", error);
    return [];
  }
}

export default async function BlogPage(props: PageProps) {
  const params = await props.params;
  const { slug } = params;

  let blogDetail;
  try {
    blogDetail = await fetchBlogDetail(slug);
    console.log("📖 Blog detail fetched:", blogDetail);
  } catch (error) {
    console.error("❌ Error fetching blog detail for slug:", slug, error);
    notFound();
  }

  if (!blogDetail) {
    console.log("📭 No blog detail found for slug:", slug);
    notFound();
  }

  const { frontmatter, content } = blogDetail;

  
  return (
    <div className="lg:w-[70%] sm:w-[95%] md:w-[85%] mx-auto">
      {/* Back button */}
      <Link
        className={buttonVariants({
          variant: "link",
          className: "!mx-0 !px-0 mb-7 !-ml-1",
        })}
        href="/blog"
      >
        <ArrowLeftIcon className="w-4 h-4 mr-1.5" /> Quay lại blog
      </Link>

      {/* Blog header */}
      <article className="pb-8">
        {/* Cover image */}
        {frontmatter.cover && (
          <div className="mb-8 rounded-lg overflow-hidden bg-muted min-h-[300px] max-h-[500px] flex items-center justify-center">
            <Image
              src={frontmatter.cover}
              alt={frontmatter.title}
              width={800}
              height={400}
              className="w-full max-h-[500px] object-contain"
              priority
            />
          </div>
        )}

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 leading-tight">
          {frontmatter.title}
        </h1>

        {/* Description */}
        {frontmatter.description && (
          <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
            {frontmatter.description}
          </p>
        )}

        {/* Meta info */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8 pb-6 border-b">
          <Authors authors={frontmatter.authors} />
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>•</span>
            <time>{formatDate(frontmatter.date)}</time>
          </div>
        </div>

        {/* Content */}
        <div className="prose prose-neutral dark:prose-invert max-w-none">
          <MarkdownRenderer content={content} />
        </div>
      </article>

      {/* Related Posts */}
      <RelatedPosts 
        currentSlug={slug}
        currentTitle={frontmatter.title}
        currentTags={frontmatter.tags}
      />

      {/* Navigation */}
      <div className="mt-12 pt-8 border-t">
        <Link
          className={buttonVariants({
            variant: "outline",
            className: "w-full sm:w-auto",
          })}
          href="/blog"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-2" />
          Xem tất cả bài viết
        </Link>
      </div>
    </div>
  );
}

function Authors({ authors }: { authors: Author[] }) {
  return (
    <div className="flex items-center gap-8 flex-wrap">
      {authors.map((author) => {
        return (
          <Link
            href={author.handleUrl}
            className="flex items-center gap-2"
            key={author.username}
          >
            <Avatar className="w-10 h-10">
              <AvatarImage src={author.avatar} />
              <AvatarFallback>
                {author.username.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="">
              <p className="text-sm font-medium">{author.username}</p>
              <p className="font-code text-[13px] text-muted-foreground">
                @{author.handle}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
