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

  try {
    const { content: mdxContent } = await compileMDX({
      source: content,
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
    return (
      <div className="p-4 border-l-4 border-red-500 bg-red-50 dark:bg-red-950/20">
        <p className="text-red-700 dark:text-red-300">
          Error rendering markdown content
        </p>
        <pre className="text-sm text-red-600 dark:text-red-400 mt-2 whitespace-pre-wrap">
          {content}
        </pre>
      </div>
    );
  }
} 