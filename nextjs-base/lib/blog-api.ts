// Blog API client for frontend
const API_BASE = process.env.NEXT_PUBLIC_BLOG_API_BASE_URL || "https://api.hcmutertic.com/api/blog-posts";

// console.log("🔗 Blog API Base URL:", API_BASE);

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
  tags?: string[];
};

export type BlogWithSlug = BlogMdxFrontmatter & { slug: string };

export type BlogDetailResponse = {
  frontmatter: BlogMdxFrontmatter;
  content: any; // ReactNode content from API
};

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

// API Response wrapper type
type ApiResponse<T> = {
  status: number;
  Body: T;
};

// API Functions

// 1. Lấy danh sách blog - GET /api/blog-posts với pagination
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

// 1a. Lấy danh sách blog với thông tin pagination
export async function fetchBlogsWithPagination(
  page: number = 0, 
  size: number = 10, 
  search?: string, 
  tag?: string
): Promise<BlogsResponse> {
  console.log("🚀 fetchBlogsWithPagination called with UI page:", page, "API page:", page + 1);
  
  try {
    // Tạo URL với query parameters theo API doc
    const params = new URLSearchParams();
    
    // Basic pagination parameters - Convert 0-based to 1-based for API
    params.append('page', (page + 1).toString()); // Convert to 1-based for API
    params.append('size', size.toString());
    
    // Optional search parameters
    if (search) params.append('search', search);
    if (tag) params.append('tag', tag);

    const url = `${API_BASE}?${params.toString()}`;
    // console.log("🌐 Fetching from URL:", url);

    const res = await fetch(url, {
      method: "GET",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
      },
      cache: "no-store",
      mode: "cors"
    });
    
    // console.log("📊 Fetch completed. Status:", res.status, "OK:", res.ok);

    if (!res.ok) throw new Error(`Failed to fetch blogs: ${res.status} ${res.statusText}`);
    
    const data = await res.json();
    // console.log("🔍 API Response:", data);
    
    // API trả về format { data: [...], pagination: {...} } theo API doc
    const blogsData = data.data || [];
    const paginationData = data.pagination || {};
    
    // Transform blogs data theo API doc format
    const blogs = blogsData.map((blog: any) => ({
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
      tags: blog.tags || []
    }));

    // Transform pagination data - API trả về 1-based, chuyển về 0-based cho UI
    const pagination: PaginationInfo = {
      totalItems: paginationData.totalItems || 0,
      totalPages: paginationData.totalPages || 0,
      currentPage: (paginationData.currentPage || 1) - 1, // Convert 1-based to 0-based
      nextPage: paginationData.nextPage ? paginationData.nextPage - 1 : null, // Convert to 0-based
      prevPage: paginationData.prevPage ? paginationData.prevPage - 1 : null  // Convert to 0-based
    };
    
    console.log("📄 Pagination transform:", {
      "API response": paginationData,
      "UI pagination": pagination
    });

    return { blogs, pagination };
  } catch (error) {
    console.error("❌ Error fetching blogs with pagination:", error);
    console.log("🔄 Returning fallback mock data...");
    
    // Fallback to mock data for development
    return { 
      blogs: [
        {
          slug: "sample-blog-1",
          title: "Sample Blog Post 1",
          description: "This is a sample blog post description to demonstrate the layout while the API is being set up. Lorem ipsum dolor sit amet, consectetur adipiscing elit...",
          date: new Date().toISOString(),
          authors: [{ 
            avatar: '', 
            handle: 'demo', 
            username: 'Demo Author', 
            handleUrl: '#' 
          }],
          cover: "https://via.placeholder.com/400x200?text=Sample+Blog+1",
          tags: ["demo", "sample", "test"]
        },
        {
          slug: "sample-blog-2", 
          title: "Sample Blog Post 2",
          description: "Another sample blog post to show the grid layout and styling. This helps visualize how the actual blog posts will appear once connected to the real API...",
          date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
          authors: [{ 
            avatar: '', 
            handle: 'demo', 
            username: 'Demo Author', 
            handleUrl: '#' 
          }],
          cover: "https://via.placeholder.com/400x200?text=Sample+Blog+2",
          tags: ["tutorial", "guide"]
        },
        {
          slug: "sample-blog-3",
          title: "Sample Blog Post 3", 
          description: "A third sample blog post to demonstrate pagination and multiple posts. The blog system is ready and waiting for real API data...",
          date: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
          authors: [{ 
            avatar: '', 
            handle: 'demo', 
            username: 'Demo Author', 
            handleUrl: '#' 
          }],
          cover: "https://via.placeholder.com/400x200?text=Sample+Blog+3",
          tags: ["development", "frontend"]
        }
      ], 
      pagination: { 
        totalItems: 3, 
        totalPages: 1, 
        currentPage: 0, 
        nextPage: null, 
        prevPage: null 
      } 
    };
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
