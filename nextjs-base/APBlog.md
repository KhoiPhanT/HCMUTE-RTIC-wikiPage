# API Documentation: Blog Module

## Overview
Hệ thống Blog sử dụng các file `.mdx` trong thư mục `contents/blogs/` để lưu trữ nội dung và metadata. Các API nội bộ (server-side) được xây dựng để lấy danh sách, chi tiết, và metadata của các bài blog.

---

## 1. Lấy danh sách blog

### Method: `getAllBlogsFrontmatter()`
- **Mô tả:** Lấy toàn bộ frontmatter (metadata) của các bài blog.
- **Trả về:**
  - Kiểu: `Array<BlogMdxFrontmatter & { slug: string }>`
  - Ví dụ:
    ```json
    [
      {
        "title": "Tiêu đề bài viết",
        "description": "Mô tả ngắn",
        "date": "2025-06-25",
        "authors": [
          {
            "avatar": "/path/to/avatar.png",
            "handle": "tacgia1",
            "username": "Tên tác giả",
            "handleUrl": "https://..."
          }
        ],
        "cover": "/path/to/image.png",
        "slug": "ten-file-mdx"
      }
    ]
    ```

---

## 2. Lấy chi tiết nội dung blog

### Method: `getCompiledBlogForSlug(slug: string)`
- **Mô tả:** Lấy nội dung đã biên dịch và frontmatter của một bài blog theo `slug`.
- **Tham số:**
  - `slug`: Tên file `.mdx` (không có đuôi)
- **Trả về:**
  - Kiểu: `{ frontmatter: BlogMdxFrontmatter, content: ReactNode }`
  - Ví dụ:
    ```json
    {
      "frontmatter": {
        "title": "Tiêu đề bài viết",
        "description": "Mô tả ngắn",
        "date": "2025-06-25",
        "authors": [
          {
            "avatar": "/path/to/avatar.png",
            "handle": "tacgia1",
            "username": "Tên tác giả",
            "handleUrl": "https://..."
          }
        ],
        "cover": "/path/to/image.png"
      },
      "content": "<ReactNode>...</ReactNode>"
    }
    ```

---

## 3. Lấy frontmatter của một blog

### Method: `getBlogFrontmatter(slug: string)`
- **Mô tả:** Lấy metadata (frontmatter) của một bài blog theo `slug`.
- **Tham số:**
  - `slug`: Tên file `.mdx` (không có đuôi)
- **Trả về:**
  - Kiểu: `BlogMdxFrontmatter`
  - Ví dụ:
    ```json
    {
      "title": "Tiêu đề bài viết",
      "description": "Mô tả ngắn",
      "date": "2025-06-25",
      "authors": [
        {
          "avatar": "/path/to/avatar.png",
          "handle": "tacgia1",
          "username": "Tên tác giả",
          "handleUrl": "https://..."
        }
      ],
      "cover": "/path/to/image.png"
    }
    ```

---

## 4. Lấy danh sách slug blog

### Method: `getAllBlogStaticPaths()`
- **Mô tả:** Lấy danh sách tất cả các slug (tên file không có đuôi) của blog.
- **Trả về:**
  - Kiểu: `string[]`
  - Ví dụ:
    ```json
    ["file-rec", "next-react"]
    ```

---

## API Documentation: Blog Module (RESTful Endpoints)

## Overview
Hệ thống Blog cung cấp các endpoint RESTful để truy xuất danh sách, chi tiết, metadata và slug của các bài blog.

---

## 1. Lấy danh sách blog    
### Endpoint
- **URL:** `/api/blogs`
- **Method:** `GET`
- **Mô tả:** Lấy toàn bộ frontmatter (metadata) của các bài blog.
- **Response:**
  - Status: `200 OK`
  - Body:
    ```json
    [
      {
        "title": "Tiêu đề bài viết",
        "description": "Mô tả ngắn",
        "date": "2025-06-25",
        "authors": [
          {
            "avatar": "/path/to/avatar.png",
            "handle": "tacgia1",
            "username": "Tên tác giả",
            "handleUrl": "https://..."
          }
        ],
        "cover": "/path/to/image.png",
        "slug": "ten-file-mdx"
      }
    ]
    ```

---

## 2. Lấy chi tiết nội dung blog

### Endpoint
- **URL:** `/api/blogs/:slug`
- **Method:** `GET`
- **Mô tả:** Lấy nội dung đã biên dịch và frontmatter của một bài blog theo `slug`.
- **Response:**
  - Status: `200 OK`
  - Body:
    ```json
    {
      "frontmatter": {
        "title": "Tiêu đề bài viết",
        "description": "Mô tả ngắn",
        "date": "2025-06-25",
        "authors": [ 
          {
            "avatar": "/path/to/avatar.png",
            "handle": "tacgia1",
            "username": "Tên tác giả",
            "handleUrl": "https://..."
          }
        ],
        "cover": "/path/to/image.png"
      },
      "content": "<HTML hoặc ReactNode>"
    }
    ```
  - Status: `404 Not Found` nếu không tồn tại

---

## 3. Lấy frontmatter của một blog

### Endpoint
- **URL:** `/api/blogs/:slug/frontmatter`
- **Method:** `GET`
- **Mô tả:** Lấy metadata (frontmatter) của một bài blog theo `slug`.
- **Response:**
  - Status: `200 OK`
  - Body:
    ```json
    {
      "title": "Tiêu đề bài viết",
      "description": "Mô tả ngắn",
      "date": "2025-06-25",
      "authors": [
        {
          "avatar": "/path/to/avatar.png",
          "handle": "tacgia1",
          "username": "Tên tác giả",
          "handleUrl": "https://..."
        }
      ],
      "cover": "/path/to/image.png"
    }
    ```
  - Status: `404 Not Found` nếu không tồn tại

---

## 4. Lấy danh sách slug blog

### Endpoint
- **URL:** `/api/blogs/slugs`
- **Method:** `GET`
- **Mô tả:** Lấy danh sách tất cả các slug (tên file không có đuôi) của blog.
- **Response:**
  - Status: `200 OK`
  - Body:
    ```json
    ["file-rec", "next-react"]
    ```

---

## 5. Tạo mới blog

### Endpoint
- **URL:** `/api/blogs`
- **Method:** `POST`
- **Mô tả:** Tạo mới một bài blog.
- **Request Body:**
  ```json
  {
    "title": "Tiêu đề bài viết",
    "description": "Mô tả ngắn",
    "date": "2025-06-25",
    "authors": [
      {
        "avatar": "/path/to/avatar.png",
        "handle": "tacgia1",
        "username": "Tên tác giả",
        "handleUrl": "https://..."
      }
    ],
    "cover": "/path/to/image.png",
    "content": "<Nội dung MDX>"
  }
  ```
- **Response:**
  - Status: `201 Created`
  - Body: `{ "message": "Created", "slug": "ten-file-mdx" }`

---

## 6. Cập nhật blog

### Endpoint
- **URL:** `/api/blogs/:slug`
- **Method:** `PUT` hoặc `PATCH`
- **Mô tả:** Cập nhật nội dung và metadata của một bài blog.
- **Request Body:**
  ```json
  {
    "title": "Tiêu đề mới",
    "description": "Mô tả mới",
    "date": "2025-06-26",
    "authors": [ ... ],
    "cover": "/path/to/image.png",
    "content": "<Nội dung MDX mới>"
  }
  ```
- **Response:**
  - Status: `200 OK`
  - Body: `{ "message": "Updated" }`
  - Status: `404 Not Found` nếu không tồn tại

---

## 7. Xóa blog

### Endpoint
- **URL:** `/api/blogs/:slug`
- **Method:** `DELETE`
- **Mô tả:** Xóa một bài blog theo slug.
- **Response:**
  - Status: `200 OK`
  - Body: `{ "message": "Deleted" }`
  - Status: `404 Not Found` nếu không tồn tại

---

## Định nghĩa kiểu dữ liệu

### BlogMdxFrontmatter
```ts
{
  title: string;
  description: string;
  date: string;
  authors: Array<{
    avatar?: string;
    handle: string;
    username: string;
    handleUrl: string;
  }>;
  cover: string;
}
```
