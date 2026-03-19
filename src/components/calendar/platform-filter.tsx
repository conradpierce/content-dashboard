"use client";

import { Button } from "@/components/ui/button";
import {
  PLATFORM_LABELS,
  PLATFORM_COLORS,
  type Platform,
} from "@/lib/analytics-data";

interface PlatformFilterProps {
  available: Platform[];
  active: Set<Platform>;
  onChange: (next: Set<Platform>) => void;
  counts: Partial<Record<Platform, number>>;
}

export function PlatformFilter({
  available,
  active,
  onChange,
  counts,
}: PlatformFilterProps) {
  const allActive = active.size === 0; // empty set = show all

  function toggle(platform: Platform) {
    const next = new Set(active);
    if (next.has(platform)) {
      next.delete(platform);
    } else {
      next.add(platform);
    }
    // If all platforms are selected, reset to empty (meaning "all")
    if (next.size === available.length) {
      onChange(new Set());
    } else {
      onChange(next);
    }
  }

  function showAll() {
    onChange(new Set());
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Button
        variant={allActive ? "default" : "outline"}
        size="xs"
        onClick={showAll}
        className="text-xs"
      >
        All
      </Button>
      {available.map((p) => {
        const isActive = allActive || active.has(p);
        const color = PLATFORM_COLORS[p];
        return (
          <Button
            key={p}
            variant="outline"
            size="xs"
            onClick={() => toggle(p)}
            className="gap-1.5 text-xs"
            style={{
              borderColor: isActive ? `${color}60` : undefined,
              background: isActive ? `${color}15` : undefined,
              color: isActive ? color : undefined,
            }}
          >
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ background: color, opacity: isActive ? 1 : 0.4 }}
            />
            {PLATFORM_LABELS[p]}
            <span className="text-[10px] opacity-60">{counts[p] ?? 0}</span>
          </Button>
        );
      })}
    </div>
  );
}
