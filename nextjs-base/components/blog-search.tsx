"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SearchIcon, XIcon } from "lucide-react";

interface BlogSearchProps {
  onSearch: (search: string, tag: string) => void;
  loading?: boolean;
}

export function BlogSearch({ onSearch, loading }: BlogSearchProps) {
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
            placeholder="Search blogs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            disabled={loading}
            className="w-full"
          />
        </div>
        <div className="flex-1">
          <Input
            placeholder="Filter by tag..."
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            disabled={loading}
            className="w-full"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={loading} size="sm">
            <SearchIcon className="w-4 h-4 mr-2" />
            Search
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
              Clear
            </Button>
          )}
        </div>
      </div>
      {(search || tag) && (
        <div className="mt-2 text-sm text-muted-foreground">
          {search && <span>Search: "{search}"</span>}
          {search && tag && <span> • </span>}
          {tag && <span>Tag: "{tag}"</span>}
        </div>
      )}
    </form>
  );
}
