import { buttonVariants } from "@/components/ui/button";
import { fetchProjectDetail, fetchProjectsWithPagination } from "@/lib/project-api";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { formatDate } from "@/lib/utils";
import { RelatedPosts } from "@/components/related-project";

type PageProps = {
  params: { id: string };   // không phải Promise
};

// Metadata cho SEO
export async function generateMetadata({ params }: PageProps) {
  const id = Number(params.id);
  try {
    const project = await fetchProjectDetail(id);
    if (!project) return {};
    return {
      title: project.name,
      description: project.full_description?.slice(0, 150) || "Dự án",
    };
  } catch (error) {
    console.error("Error fetching project metadata:", error);
    return {};
  }
}

export default async function ProjectPage({ params }: PageProps) {
  const id = Number(params.id);

  let project;
  try {
    project = await fetchProjectDetail(id);
  } catch (error) {
    console.error("❌ Error fetching project detail for id:", id, error);
    notFound();
  }

  if (!project) {
    console.log("📭 No project found for id:", id);
    notFound();
  }

  return (
    <div className="lg:w-[70%] sm:w-[95%] md:w-[85%] mx-auto">
      {/* Back button */}
      <Link
        className={buttonVariants({
          variant: "link",
          className: "!mx-0 !px-0 mb-7 !-ml-1",
        })}
        href="/projects"
      >
        <ArrowLeftIcon className="w-4 h-4 mr-1.5" /> Quay lại danh sách dự án
      </Link>

      <article className="pb-8">
        {/* Thumbnail */}
        {project.thumbnail_url && (
           <div className="mb-8 rounded-lg overflow-hidden bg-muted min-h-[300px] max-h-[500px] flex items-center justify-center">
            <Image
              src={project.thumbnail_url || "/default-project.jpg"}
              alt={project.name}
              width={800}
              height={400}
              className="w-full max-h-[500px] object-contain"
              priority
            />
          </div>
        )}

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 leading-tight">
          {project.name}
        </h1>

        {/* Meta info */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8 pb-6 border-b text-muted-foreground text-sm">
          <span>Loại: {project.type}</span>
          <span>•</span>
          <span>Trạng thái: {project.status}</span>
          <span>•</span>
          <span>Thẻ : {project.tags}</span>
          {project.start_date && (
            <>
              <span>•</span>
              <span>Bắt đầu: {formatDate(project.start_date)}</span>
            </>
          )}
          {project.end_date && (
            <>
              <span>•</span>
              <span>Kết thúc: {formatDate(project.end_date)}</span>
            </>
          )}
        </div>

        {/* Description */}
        {project.full_description && (
          <div className="prose prose-neutral dark:prose-invert max-w-none">
            <p>{project.full_description}</p>
          </div>
        )}
      </article>
            {/* Related Project */}
      <RelatedPosts 
        currentId={id}
        currentTitle={project.name}
        currentTags={project.tags}
      />

      {/* Navigation */}
      <div className="mt-12 pt-8 border-t">
        <Link
          className={buttonVariants({
            variant: "outline",
            className: "w-full sm:w-auto",
          })}
          href="/projects"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-2" />
          Xem tất cả dự án
        </Link>
      </div>
    </div>
  );
}
