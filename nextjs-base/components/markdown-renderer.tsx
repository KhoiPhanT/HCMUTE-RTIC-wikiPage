import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypePrism from "rehype-prism-plus";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSlug from "rehype-slug";
import rehypeCodeTitles from "rehype-code-titles";

// Import custom components
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Pre from "@/components/markdown/pre";
import Note from "@/components/markdown/note";
import { Stepper, StepperItem } from "@/components/markdown/stepper";
import Image from "@/components/markdown/image";
import Link from "@/components/markdown/link";
import Outlet from "@/components/markdown/outlet";
import Files from "@/components/markdown/files";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const components = {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  pre: Pre,
  Note,
  Stepper,
  StepperItem,
  img: Image,
  a: Link,
  Outlet,
  Files,
  table: Table,
  thead: TableHeader,
  th: TableHead,
  tr: TableRow,
  tbody: TableBody,
  td: TableCell,
};

type MarkdownRendererProps = {
  content: string;
};

export default async function MarkdownRenderer({ content }: MarkdownRendererProps) {
  if (!content) {
    return <div>No content available</div>;
  }

  // Clean up content to remove problematic patterns
  const cleanContent = content
    // Remove contentReference patterns that cause MDX errors
    .replace(/:contentReference\[oaicite:\d+\]\{index=\d+\}/g, '')
    // Remove any remaining problematic index references
    .replace(/\{index=\d+\}/g, '')
    // Remove any remaining oaicite patterns
    .replace(/\[oaicite:\d+\]/g, '')
    // Clean up multiple spaces but preserve line breaks
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n/g, '\n\n')
    .trim();

  try {
    const { content: mdxContent } = await compileMDX({
      source: cleanContent,
      options: {
        mdxOptions: {
          remarkPlugins: [remarkGfm],
          rehypePlugins: [
            rehypeCodeTitles,
            rehypePrism,
            rehypeSlug,
            rehypeAutolinkHeadings,
          ],
        },
      },
      components,
    });

    return <>{mdxContent}</>;
  } catch (error) {
    console.error("Error compiling markdown:", error);
    console.error("Clean content:", cleanContent);
    
    // Fallback: render as plain HTML with basic markdown styling
    return (
      <div className="prose prose-neutral dark:prose-invert max-w-none">
        <div className="p-4 border-l-4 border-amber-500 bg-amber-50 dark:bg-amber-950/20 mb-4">
          <p className="text-amber-700 dark:text-amber-300 text-sm">
            ⚠️ Content rendered in safe mode due to parsing issues
          </p>
        </div>
        <div 
          className="markdown-content"
          dangerouslySetInnerHTML={{ 
            __html: cleanContent
              .replace(/\n/g, '<br>')
              .replace(/#{4}\s*(.*)/g, '<h4>$1</h4>')
              .replace(/#{3}\s*(.*)/g, '<h3>$1</h3>')
              .replace(/#{2}\s*(.*)/g, '<h2>$1</h2>')
              .replace(/#{1}\s*(.*)/g, '<h1>$1</h1>')
              .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
              .replace(/\*(.*?)\*/g, '<em>$1</em>')
              .replace(/---/g, '<hr>')
          }}
        />
      </div>
    );
  }
} 