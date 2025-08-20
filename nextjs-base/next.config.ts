import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    domains: [
      "e.khoahoc.tv",
      "ui.shadcn.com",
      "images.unsplash.com",
      "picsum.photos",
      "img.freepik.com",
      "via.placeholder.com",
      "media.wired.com",
      "cdn.pixabay.com",
      "images.pexels.com",
      "upload.wikimedia.org",
      "github.com",
      "raw.githubusercontent.com",
      "avatars.githubusercontent.com",
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.hcmutertic.com",
        port: "",
        pathname: "/api/v1/files/statics/**",
      },
    ],
    
  },
  // if used turbopack
  // transpilePackages: ["next-mdx-remote"],
};

export default nextConfig;
