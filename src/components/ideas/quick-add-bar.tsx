"use client";

import { useState, useRef, type KeyboardEvent } from "react";
import { Plus, Link as LinkIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  IDEA_CATEGORIES,
  CATEGORY_LABELS,
  IDEA_PLATFORMS,
  IDEA_PLATFORM_LABELS,
  extractUrl,
  type IdeaCategory,
  type IdeaPlatform,
} from "@/lib/ideas-data";

interface QuickAddBarProps {
  onAdd: (data: {
    text: string;
    url: string;
    category: IdeaCategory;
    platform: IdeaPlatform;
  }) => void;
}

export function QuickAddBar({ onAdd }: QuickAddBarProps) {
  const [input, setInput] = useState("");
  const [category, setCategory] = useState<IdeaCategory>("caption");
  const [platform, setPlatform] = useState<IdeaPlatform>("general");
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit() {
    const trimmed = input.trim();
    if (!trimmed) return;

    const { url, rest } = extractUrl(trimmed);
    onAdd({
      text: rest || (url ? `Link: ${url}` : trimmed),
      url,
      category,
      platform,
    });
    setInput("");
    inputRef.current?.focus();
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {/* Main input */}
        <div className="relative flex-1">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Paste a URL, type a caption idea, or jot a note… press Enter to save"
            className="pr-10"
          />
          {input.match(/https?:\/\//) && (
            <LinkIcon className="absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-blue-600" />
          )}
        </div>

        {/* Category select */}
        <Select
          value={category}
          onValueChange={(v) => setCategory(v as IdeaCategory)}
        >
          <SelectTrigger className="w-full sm:w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {IDEA_CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Platform select */}
        <Select
          value={platform}
          onValueChange={(v) => setPlatform(v as IdeaPlatform)}
        >
          <SelectTrigger className="w-full sm:w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {IDEA_PLATFORMS.map((p) => (
              <SelectItem key={p} value={p}>
                {IDEA_PLATFORM_LABELS[p]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Add button */}
        <Button onClick={handleSubmit} disabled={!input.trim()} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </div>
    </div>
  );
}
