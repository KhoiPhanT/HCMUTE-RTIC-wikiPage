// Blog API client for frontend
const API_BASE = process.env.NEXT_PUBLIC_BLOG_API_BASE_URL || "https://api.hcmutertic.com/api/v1/blog-posts";


// --- Định nghĩa các kiểu dữ liệu (Types) ---
export type Author = {
  avatar?: string;
  handle: string;
  username: string;
  handleUrl: string;
};

// Kiểu dữ liệu cho một tag đơn lẻ
type Tag = {
  id: number;
  name: string;
  slug: string;
}

export type BlogMdxFrontmatter = {
  id: number; // Thêm ID để có thể fetch tags
  slug: string;
  title: string;
  description: string; 
  date: string;
  authors: Author[];
  cover: string;
  tags?: string[];
};

export type BlogWithSlug = BlogMdxFrontmatter;

// SỬA LỖI: Đơn giản hóa PaginationInfo để khớp với dữ liệu API
export type PaginationInfo = {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  nextPage: number | null;
  prevPage: number | null;

};

export type BlogsResponse = {
  blogs: BlogWithSlug[];
  pagination: PaginationInfo;
};

// interface ApiDataResponse {
//   data: any[];
//   pagination: PaginationInfo;
// }


export async function fetchBlogs(
  page: number = 0, 
  size: number = 10, 
  search?: string, 
  tag?: string
): Promise<BlogWithSlug[]> {
  try {
    const response = await fetchBlogsWithPagination(page, size, search, tag);
    return response.blogs;
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return [];
  }
}

type ApiResponse<T> = {
  status: number;
  Body: T;
};

export type BlogDetailResponse = {
  id: number;
  frontmatter: BlogMdxFrontmatter;
  content: any; // ReactNode content from API
};


// --- HÀM MỚI: Lấy tags cho một bài viết cụ thể ---
async function fetchTagsForBlog(blogId: number): Promise<string[]> {
    try {
        // API này dùng endpoint /blogs/{id}/tags
        const url = `https://api.hcmutertic.com/api/v1/blogs/{id}/tags?id=${blogId}`;
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) {
            console.error(`Không thể lấy tags cho blog ID ${blogId}, status: ${res.status}`);
            return [];
        }
        const data = await res.json();
        console.log("datatag", data);
        return data.name || [];

    } catch (error) {
        console.error(`Lỗi khi lấy tags cho blog ID ${blogId}:`, error);
        return [];
    }
}


/**
 * Hàm chính để lấy danh sách bài viết và gộp dữ liệu tags.
 */
export async function fetchBlogsWithPagination(
  page: number = 1,
  size: number = 10,
  search?: string,
  tag?: string
): Promise<BlogsResponse> {
  try {
    

    const params = new URLSearchParams();
    params.append("page", (page - 1).toString());
    params.append("size", size.toString());
    if (search) params.append('search', search);
    if (tag) params.append('tag', tag);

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
    console.log("data", data);

 
    const blogs: BlogMdxFrontmatter[] = await Promise.all(
      (data.data || []).map(async (blog: any) => {
        const tags = await fetchTagsForBlog(blog.id);
        return {
      id: blog.id,
      slug: blog.slug || blog.id?.toString() || blog.title?.toLowerCase().replace(/\s+/g, '-'),
      title: blog.title || 'Untitled',
      description: blog.shortContent || blog.content?.substring(0, 200) || 'No description available', // Dùng shortContent trước
      date: blog.publishedAt || new Date().toISOString(),
      authors: [{
        avatar: '',
        handle: blog.authorName?.toLowerCase()?.replace(/\s+/g, '') || 'admin',
        username: blog.authorName || 'Admin',
        handleUrl: '#'
      }],
      cover: blog.thumbnailUrl || '/default-cover.jpg',
      tags
        };
      })
    );

    const pagination: PaginationInfo = {
      totalItems: data.pagination?.totalItems || blogs.length,
      totalPages: data.pagination?.totalPages || 1,
      currentPage: data.pagination?.currentPage || 1,
      nextPage: data.pagination?.nextPage ?? null,
      prevPage: data.pagination?.prevPage ?? null,
    };
    
    console.log("pagination", pagination);
    return { blogs, pagination };
  } catch (error) {
    console.error("❌ Error fetching projects:", error);
    return {
      blogs: [],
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

// HÀM 3: Lấy danh sách bài viết (có thể lọc theo tag)

// 2. Lấy chi tiết nội dung blog - GET /api/blogs/:slug
export async function fetchBlogDetail(slug: string): Promise<BlogDetailResponse | null> {
  try {
    // API expect query parameter: /api/blogs/{slug}?slug={slug}
    const url = `${API_BASE}/${slug}?slug=${slug}`;

    
    const res = await fetch(url, { cache: "no-store" });

    
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`Failed to fetch blog detail: ${res.status} ${res.statusText}`);
    }
    
    const data: ApiResponse<any> = await res.json();
    console.log("🔍 Raw blog detail response:", JSON.stringify(data, null, 2));
    
    const responseBody = data.Body || data;
    console.log("📦 Response body:", JSON.stringify(responseBody, null, 2));
    
    // API có thể trả về format khác nhau, cần check structure
    const frontmatter = responseBody.frontmatterResponse || responseBody;
    
    const result = {
      id: responseBody.id,
      frontmatter: {
        title: frontmatter.title || 'Untitled',
        description: frontmatter.description || frontmatter.shortContent || '',
        date: frontmatter.date || frontmatter.publishedAt || new Date().toISOString(),
        authors: frontmatter.authors || (frontmatter.authorName ? [{ 
          username: frontmatter.authorName, 
          handle: 'author', 
          avatar: '', 
          handleUrl: '#' 
        }] : []),
        cover: frontmatter.cover || frontmatter.thumbnailUrl || '/default-cover.jpg',
        tags: frontmatter.tags || []
      },
      content: responseBody.content || frontmatter.content || "Nội dung không có sẵn."
    };
    
    console.log("✅ Processed blog detail result:", JSON.stringify(result, null, 2));
    

    return result;
  } catch (error) {
    console.error("Error fetching blog detail:", error);
    return null;
  }
}

// 3. Lấy frontmatter của một blog - GET /api/blogs/:slug/frontmatter
export async function fetchBlogFrontmatter(slug: string): Promise<BlogMdxFrontmatter | null> {
  try {
    // Endpoint /frontmatter chưa được implement, dùng endpoint detail thay thế
    const blogDetail = await fetchBlogDetail(slug);
    return blogDetail?.frontmatter || null;
  } catch (error) {
    console.error("Error fetching blog frontmatter:", error);
    return null;
  }
}

// 4. Lấy danh sách slug blog - GET /api/blogs/slugs
export async function fetchBlogSlugs(): Promise<string[]> {
  try {
    // Endpoint /slugs chưa được implement, dùng endpoint blogs để extract slugs
    const blogs = await fetchBlogs();
    return blogs.map(blog => blog.slug);
  } catch (error) {
    console.error("Error fetching blog slugs:", error);
    return [];
  }
}

// 5. Tạo mới blog - POST /api/blogs
export async function createBlog(blogData: {
  title: string;
  description: string;
  date: string;
  authors: Author[];
  cover: string;
  content: string;
}): Promise<{ message: string; slug: string }> {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(blogData),
  });
  if (!res.ok) throw new Error("Failed to create blog");
  const data = await res.json();
  return data.Body || data;
}

// 6. Cập nhật blog - PUT /api/blogs/:slug
export async function updateBlog(slug: string, blogData: {
  title?: string;
  description?: string;
  date?: string;
  authors?: Author[];
  cover?: string;
  content?: string;
}): Promise<{ message: string }> {
  const res = await fetch(`${API_BASE}/${slug}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(blogData),
  });
  if (!res.ok) {
    if (res.status === 404) throw new Error("Blog not found");
    throw new Error("Failed to update blog");
  }
  const data = await res.json();
  return data.Body || data;
}

// 7. Xóa blog - DELETE /api/blogs/:slug
export async function deleteBlog(slug: string): Promise<{ message: string }> {
  const res = await fetch(`${API_BASE}/${slug}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    if (res.status === 404) throw new Error("Blog not found");
    throw new Error("Failed to delete blog");
  }
  const data = await res.json();
  return data.Body || data;
}
