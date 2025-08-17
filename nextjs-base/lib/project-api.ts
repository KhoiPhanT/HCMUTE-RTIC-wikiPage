// Project API client for frontend
const API_BASE =
  process.env.NEXT_PUBLIC_PROJECT_API_BASE_URL ||
  "https://api.hcmutertic.com/api/v1/projects";

// Types
export type ProjectSummary = {
  id: number;
  name: string;
  type: string;
  status: string;
  thumbnail_url: string;
  is_public: boolean;
  is_featured: boolean;
  tags?: string[]; // ✅ thêm tags vào
};

export type ProjectDetail = {
  id: number;
  name: string;
  status: string;
  type: string;
  full_description?: string;
  thumbnail_url?: string;
  start_date?: string | null;
  end_date?: string | null;
  created_at?: string;
  tags?: string[]; // ✅ thêm tags vào
};

export type PaginationInfo = {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  nextPage: number | null;
  prevPage: number | null;
};

export type ProjectsResponse = {
  projects: ProjectSummary[];
  pagination: PaginationInfo;
};

// 🔹 Hàm lấy tags cho 1 project
async function fetchProjectTags(id: number): Promise<string[]> {
  try {
    const res = await fetch(`${API_BASE}/${id}/tags`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return data.contentTagName || [];
  } catch (error) {
    console.error(`❌ Error fetching tags for project ${id}:`, error);
    return [];
  }
}

// 1. Lấy danh sách projects
export async function fetchProjectsWithPagination(
  page: number = 1,
  size: number = 10,
  search?: string,
  tag?: string
): Promise<ProjectsResponse> {
  try {
    const params = new URLSearchParams();
    params.append("page", (page - 1).toString());
    params.append("size", size.toString());

    const res = await fetch(`${API_BASE}?${params.toString()}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!res.ok) throw new Error(`Failed to fetch projects: ${res.status}`);

    const data = await res.json();

    // ✅ Lấy tags song song
    const projects: ProjectSummary[] = await Promise.all(
      (data.content || []).map(async (p: any) => {
        const tags = await fetchProjectTags(p.id);
        return {
          id: p.id,
          name: p.name,
          type: p.type,
          status: p.status,
          thumbnail_url:
            !p.thumbnail_url || p.thumbnail_url.includes("example.com")
              ? "/default-project.jpg"
              : p.thumbnail_url,
          is_public: p.is_public,
          is_featured: p.is_featured,
          tags, // ✅ gắn tags
        };
      })
    );

    const pagination: PaginationInfo = {
      totalItems: data.totalElements || projects.length,
      totalPages: data.totalPages || 1,
      currentPage: (data.pageNumber || 0) + 1, // API trả 0-based nên +1
      nextPage:
        data.pageNumber + 1 < data.totalPages ? data.pageNumber + 2 : null,
      prevPage: data.pageNumber > 0 ? data.pageNumber : null,
    };

    return { projects, pagination };
  } catch (error) {
    console.error("❌ Error fetching projects:", error);
    return {
      projects: [],
      pagination: {
        totalItems: 0,
        totalPages: 0,
        currentPage: 1,
        nextPage: null,
        prevPage: null,
      },
    };
  }
}

// 2. Lấy chi tiết 1 project
export async function fetchProjectDetail(
  id: number
): Promise<ProjectDetail | null> {
  try {
    const res = await fetch(`${API_BASE}/${id}`, { cache: "no-store" });

    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`Failed to fetch project detail: ${res.status}`);
    }

    const data = await res.json();
    const tags = await fetchProjectTags(id); // ✅ gọi thêm tags

    return {
      id: data.id,
      name: data.name,
      status: data.status,
      type: data.type,
      full_description: data.full_description,
      thumbnail_url:
        !data.thumbnail_url || data.thumbnail_url.includes("example.com")
          ? "/default-project.jpg"
          : data.thumbnail_url,
      start_date: data.start_date,
      end_date: data.end_date,
      created_at: data.created_at,
      tags, // ✅ gắn tags
    };
  } catch (error) {
    console.error("❌ Error fetching project detail:", error);
    return null;
  }
}
