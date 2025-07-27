// Blog API client for frontend
const API_BASE = process.env.NEXT_PUBLIC_BLOG_API_BASE_URL || "http://localhost:8081/api/blogs";

// Types from markdown.ts
export type Author = {
  avatar?: string;
  handle: string;
  username: string;
  handleUrl: string;
};

export type BlogMdxFrontmatter = {
  title: string;
  description: string;
  date: string;
  authors: Author[];
  cover: string;
};

export type BlogWithSlug = BlogMdxFrontmatter & { slug: string };

export type BlogDetailResponse = {
  frontmatter: BlogMdxFrontmatter;
  content: any; // ReactNode content from API
};

// API Response wrapper type
type ApiResponse<T> = {
  status: number;
  Body: T;
};

// API Functions

// 1. Lấy danh sách blog - GET /api/blogs
export async function fetchBlogs(): Promise<BlogWithSlug[]> {
  try {
    const res = await fetch(API_BASE, { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to fetch blogs");
    
    const data: ApiResponse<any[]> = await res.json();
    
    // API trả về format {status, Body}, ta lấy Body
    const blogs = data.Body || [];
    
    // Transform data để phù hợp với BlogWithSlug format
    return blogs.map((blog: any) => ({
      slug: blog.slug,
      title: blog.title,
      description: blog.description,
      date: blog.date,
      authors: blog.authors || [],
      cover: blog.cover || '/default-cover.jpg'
    }));
  } catch (error) {
    console.error("Error fetching blogs:", error);
    // Fallback to empty array if API fails
    return [];
  }
}

// 2. Lấy chi tiết nội dung blog - GET /api/blogs/:slug
export async function fetchBlogDetail(slug: string): Promise<BlogDetailResponse | null> {
  try {
    // API expect query parameter: /api/blogs/{slug}?slug={slug}
    const url = `${API_BASE}/${slug}?slug=${slug}`;
    console.log("Fetching blog detail from:", url);
    
    const res = await fetch(url, { cache: "no-store" });
    console.log("Response status:", res.status);
    
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`Failed to fetch blog detail: ${res.status} ${res.statusText}`);
    }
    
    const data: ApiResponse<any> = await res.json();
    console.log("API Response:", data);
    
    const responseBody = data.Body;
    
    // API trả về: { frontmatterResponse: {...}, content: "..." }
    const frontmatter = responseBody.frontmatterResponse;
    
    const result = {
      frontmatter: {
        title: frontmatter.title,
        description: frontmatter.description,
        date: frontmatter.date,
        authors: frontmatter.authors || [],
        cover: frontmatter.cover || '/default-cover.jpg'
      },
      content: responseBody.content
    };
    
    console.log("Processed result:", result);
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
