"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { SimplePagination } from "@/components/simple-pagination";
import { ProjectDetail, ProjectsResponse, fetchProjectsWithPagination } from "@/lib/project-api";
import { ProjectSearch } from "@/components/project-search";

interface ProjectListProps {
  initialData: ProjectsResponse;
}

export function ProjectList({ initialData }: ProjectListProps) {
  const [allProjects, setAllProjects] = useState<ProjectDetail[]>(initialData.projects);
  const [filteredProjects, setFilteredProjects] = useState<ProjectDetail[]>(initialData.projects);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Fetch ban đầu (hoặc khi muốn refresh toàn bộ data)
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");
        const newData = await fetchProjectsWithPagination(1, 100); // lấy nhiều 1 lần
        setAllProjects(newData.projects || []);
        setFilteredProjects(newData.projects || []);
      } catch (err) {
        console.error("Lỗi khi tải dự án:", err);
        setError("Không thể tải dự án. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Xử lý search (lọc ở frontend)
  const handleSearch = (search: string, tag: string) => {
    let result = allProjects;

    if (search) {
      result = result.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (tag) {
      result = result.filter(
        (p) =>
          p.type.toLowerCase().includes(tag.toLowerCase()) ||
          p.status.toLowerCase().includes(tag.toLowerCase()) ||
          (p.tags && p.tags.some((t) => t.toLowerCase().includes(tag.toLowerCase())))
      );
    }

    setFilteredProjects(result);
    setCurrentPage(1); // reset về trang 1 khi search
  };

  // Pagination frontend
  const startIndex = (currentPage - 1) * pageSize;
  const currentProjects = filteredProjects.slice(startIndex, startIndex + pageSize);
  const totalPages = Math.ceil(filteredProjects.length / pageSize);

  return (
    <div className="container mx-auto px-4">
      <ProjectSearch onSearch={handleSearch} loading={loading} />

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

      <div className="grid md:grid-cols-3 sm:grid-cols-2 grid-cols-1 sm:gap-6 gap-4 mb-8 auto-rows-fr">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm animate-pulse h-full flex flex-col">
                <div className="h-48 bg-muted"></div>
                <div className="flex-1 flex flex-col p-6">
                  <div className="h-6 bg-muted rounded mb-3"></div>
                  <div className="h-4 bg-muted rounded w-3/4 mb-4"></div>
                  <div className="space-y-2 mb-4 flex-1">
                    <div className="h-3 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded w-2/3"></div>
                  </div>
                </div>
              </div>
            ))
          : currentProjects.length > 0
          ? currentProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))
          : !error && (
              <div className="col-span-full text-center py-12">
                <p className="text-muted-foreground text-lg">Không tìm thấy dự án</p>
              </div>
            )}
      </div>

      {!error && totalPages > 1 && (
        <>
          <SimplePagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
          <div className="text-center text-sm text-muted-foreground mt-4">
            Hiển thị {currentProjects.length} trong {filteredProjects.length} dự án
          </div>
        </>
      )}
    </div>
  );
}

function ProjectCard({ project }: { project: ProjectDetail }) {
  return (
    <Link href={`/projects/${project.id}`} className="block h-full">
      <article className="group bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer h-full flex flex-col">
        <div className="relative overflow-hidden">
          <Image
            src={project.thumbnail_url || "/placeholder.png"}
            alt={project.name}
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
              {project.name}
            </h3>
            {project.tags && project.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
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

          <p className="text-sm text-muted-foreground">Loại: {project.type}</p>

          {project.full_description && (
            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-4 flex-1">
              {project.full_description}
            </p>
          )}

          <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
            <div className="flex flex-col">
              <span className="text-sm font-medium text-foreground">
                {project.name}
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
