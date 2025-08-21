"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

interface ProjectPaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export function ProjectPagination({
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
}: ProjectPaginationProps) {
  console.log("🎨 BlogPagination render:", { currentPage, totalPages, totalItems });
  
  if (totalPages <= 1) return null;

  // Ensure currentPage is within bounds
  const safePage = Math.max(0, Math.min(currentPage, totalPages - 1));
  
  const startItem = safePage * 10 + 1;
  const endItem = Math.min((safePage + 1) * 10, totalItems);

  const handlePageClick = (page: number) => {
    console.log("🎯 Page button clicked:", page, "current:", safePage);
    onPageChange(page);
  };

  return (
    <div className="flex items-center justify-between w-full mt-8">
      <div className="text-sm text-muted-foreground">
        Showing {startItem}-{endItem} of {totalItems} posts
      </div>
      
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageClick(safePage - 1)}
          disabled={safePage <= 0}
        >
          <ChevronLeftIcon className="w-4 h-4 mr-1" />
          Previous
        </Button>
        
        <div className="flex items-center gap-1">
          {/* Đơn giản hóa: chỉ hiển thị từng trang riêng lẻ */}
          {Array.from({ length: totalPages }, (_, i) => {
            if (totalPages > 7) {
              // Chỉ hiển thị: [1] ... [current-1] [current] [current+1] ... [last]
              if (i === 0 || i === totalPages - 1 || Math.abs(i - safePage) <= 1) {
                return (
                  <Button
                    key={i}
                    variant={safePage === i ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePageClick(i)}
                    className="w-8 h-8 p-0"
                  >
                    {i + 1}
                  </Button>
                );
              } else if (i === 1 && safePage > 3) {
                return <span key={i} className="px-2">...</span>;
              } else if (i === totalPages - 2 && safePage < totalPages - 4) {
                return <span key={i} className="px-2">...</span>;
              }
              return null;
            } else {
              // Hiển thị tất cả nếu ít trang
              return (
                <Button
                  key={i}
                  variant={safePage === i ? "default" : "outline"}
                  size="sm"
                  onClick={() => handlePageClick(i)}
                  className="w-8 h-8 p-0"
                >
                  {i + 1}
                </Button>
              );
            }
          })}
        </div>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageClick(safePage + 1)}
          disabled={safePage >= totalPages - 1}
        >
          Next
          <ChevronRightIcon className="w-4 h-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
