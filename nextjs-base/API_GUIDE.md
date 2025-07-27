# Blog API Integration Guide

## Tổng quan

Ứng dụng NextJS đã được cấu hình để sử dụng API từ port 8081 thay vì đọc file MDX local. File `lib/blog-api.ts` chứa tất cả các functions để gọi API.

## Cấu hình

### Environment Variables

Tạo file `.env.local` trong thư mục `nextjs-base/` với nội dung:

```env
NEXT_PUBLIC_BLOG_API_BASE_URL=http://localhost:8081/api/blogs
```

**Chú ý:** Nếu không cấu hình, mặc định sẽ sử dụng `http://localhost:8081/api/blogs`

## API Functions Đã Triển Khai

### 1. Đọc danh sách blog
```typescript
import { fetchBlogs } from "@/lib/blog-api";

const blogs = await fetchBlogs();
// Trả về: BlogWithSlug[]
```

### 2. Đọc chi tiết blog
```typescript
import { fetchBlogDetail } from "@/lib/blog-api";

const blog = await fetchBlogDetail("slug-name");
// Trả về: BlogDetailResponse | null
```

### 3. Đọc frontmatter của blog
```typescript
import { fetchBlogFrontmatter } from "@/lib/blog-api";

const frontmatter = await fetchBlogFrontmatter("slug-name");
// Trả về: BlogMdxFrontmatter | null
```

### 4. Lấy danh sách slugs
```typescript
import { fetchBlogSlugs } from "@/lib/blog-api";

const slugs = await fetchBlogSlugs();
// Trả về: string[]
```

### 5. Tạo blog mới
```typescript
import { createBlog } from "@/lib/blog-api";

const result = await createBlog({
  title: "Tiêu đề",
  description: "Mô tả",
  date: "2025-01-01",
  authors: [...],
  cover: "/path/to/image.png",
  content: "Nội dung MDX"
});
// Trả về: { message: string; slug: string }
```

### 6. Cập nhật blog
```typescript
import { updateBlog } from "@/lib/blog-api";

const result = await updateBlog("slug-name", {
  title: "Tiêu đề mới",
  // ... các field khác
});
// Trả về: { message: string }
```

### 7. Xóa blog
```typescript
import { deleteBlog } from "@/lib/blog-api";

const result = await deleteBlog("slug-name");
// Trả về: { message: string }
```

## Types

### BlogMdxFrontmatter
```typescript
type BlogMdxFrontmatter = {
  title: string;
  description: string;
  date: string;
  authors: Author[];
  cover: string;
};
```

### Author
```typescript
type Author = {
  avatar?: string;
  handle: string;
  username: string;
  handleUrl: string;
};
```

### BlogWithSlug
```typescript
type BlogWithSlug = BlogMdxFrontmatter & { slug: string };
```

### BlogDetailResponse
```typescript
type BlogDetailResponse = {
  frontmatter: BlogMdxFrontmatter;
  content: any; // ReactNode content từ API
};
```

## Các file đã được cập nhật

1. **`lib/blog-api.ts`** - Bổ sung đầy đủ API functions và types
2. **`app/blog/page.tsx`** - Sử dụng `fetchBlogs()` thay vì đọc file local
3. **`app/blog/[slug]/page.tsx`** - Sử dụng `fetchBlogDetail()` và `fetchBlogSlugs()` thay vì functions local

## Error Handling

Tất cả API functions đều có error handling:
- Status 404 → trả về `null` 
- Các lỗi khác → throw Error với message mô tả

## Cache Strategy

Tất cả API calls đều sử dụng `cache: "no-store"` để đảm bảo dữ liệu luôn fresh từ API.

## Chạy ứng dụng

1. Đảm bảo API server đang chạy ở port 8081
2. Cấu hình `.env.local` (tùy chọn)
3. Chạy NextJS app:
   ```bash
   cd nextjs-base
   npm run dev
   ```

## API Endpoints theo APBlog.md

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/blogs` | Lấy danh sách blog |
| GET | `/api/blogs/:slug` | Lấy chi tiết blog |
| GET | `/api/blogs/:slug/frontmatter` | Lấy frontmatter blog |
| GET | `/api/blogs/slugs` | Lấy danh sách slugs |
| POST | `/api/blogs` | Tạo blog mới |
| PUT | `/api/blogs/:slug` | Cập nhật blog |
| DELETE | `/api/blogs/:slug` | Xóa blog | 