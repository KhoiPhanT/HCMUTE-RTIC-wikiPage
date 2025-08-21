"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SearchIcon, XIcon } from "lucide-react";

interface ProjectSearchProps {
  onSearch: (search: string, tag: string) => void;
  loading?: boolean;
}

export function ProjectSearch({ onSearch, loading }: ProjectSearchProps) {
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(search, tag);
  };

  const handleClear = () => {
    setSearch("");
    setTag("");
    onSearch("", "");
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input
            placeholder="Tìm kiếm dự án..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            disabled={loading}
            className="w-full"
          />
        </div>
        <div className="flex-1">
          <Input
            placeholder="Lọc theo thẻ..."
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            disabled={loading}
            className="w-full"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={loading} size="sm">
            <SearchIcon className="w-4 h-4 mr-2" />
            Tìm kiếm
          </Button>
          {(search || tag) && (
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClear}
              disabled={loading}
              size="sm"
            >
              <XIcon className="w-4 h-4 mr-2" />
              Xóa
            </Button>
          )}
        </div>
      </div>
      {(search || tag) && (
        <div className="mt-2 text-sm text-muted-foreground">
          {search && <span>Tìm kiếm: "{search}"</span>}
          {search && tag && <span> • </span>}
          {tag && <span>Thẻ: "{tag}"</span>}
        </div>
      )}
    </form>
  );
}
