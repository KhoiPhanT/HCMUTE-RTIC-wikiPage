import { ComponentProps } from "react";
import NextImage from "next/image";

type Height = ComponentProps<typeof NextImage>["height"];
type Width = ComponentProps<typeof NextImage>["width"];

// List of allowed domains for Next.js Image optimization
const ALLOWED_DOMAINS = [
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
  "api.hcmutertic.com"
];

function isUrlAllowed(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return ALLOWED_DOMAINS.some(domain => urlObj.hostname.includes(domain));
  } catch {
    return false;
  }
}

export default function Image({
  src,
  alt = "alt",
  width = 800,
  height = 350,
  className,
  ...props
}: ComponentProps<"img">) {
  if (!src) return null;
  
  // Use Next.js Image for allowed domains, fallback to regular img for others
  if (isUrlAllowed(src)) {
    return (
      <NextImage
        src={src}
        alt={alt}
        width={width as Width}
        height={height as Height}
        quality={75}
        className={`rounded-lg ${className || ''}`}
        {...props}
      />
    );
  }
  
  // Fallback to regular img tag for unconfigured domains
  return (
    <img
      src={src}
      alt={alt}
      className={`rounded-lg max-w-full h-auto ${className || ''}`}
      loading="lazy"
      {...props}
    />
  );
}
