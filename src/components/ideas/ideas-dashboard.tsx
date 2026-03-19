"use client";

import { useState, useMemo } from "react";
import { Lightbulb, Star, Archive, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  SEED_IDEAS,
  IDEA_CATEGORIES,
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  IDEA_PLATFORMS,
  IDEA_PLATFORM_LABELS,
  IDEA_PLATFORM_COLORS,
  sortIdeas,
  type Idea,
  type IdeaCategory,
  type IdeaPlatform,
  type IdeasSort,
} from "@/lib/ideas-data";
import { QuickAddBar } from "./quick-add-bar";
import { IdeaCard } from "./idea-card";

type Tab = "active" | "archived";

export function IdeasDashboard() {
  const [ideas, setIdeas] = useState<Idea[]>(SEED_IDEAS);
  const [tab, setTab] = useState<Tab>("active");
  const [sort, setSort] = useState<IdeasSort>("newest");
  const [categoryFilter, setCategoryFilter] = useState<IdeaCategory | "all">("all");
  const [platformFilter, setPlatformFilter] = useState<IdeaPlatform | "all">("all");
  const [favOnly, setFavOnly] = useState(false);

  // ── Derived ──

  const active = useMemo(() => ideas.filter((i) => !i.archived), [ideas]);
  const archived = useMemo(() => ideas.filter((i) => i.archived), [ideas]);

  const pool = tab === "active" ? active : archived;

  const filtered = useMemo(() => {
    let list = pool;
    if (categoryFilter !== "all") list = list.filter((i) => i.category === categoryFilter);
    if (platformFilter !== "all") list = list.filter((i) => i.platform === platformFilter);
    if (favOnly) list = list.filter((i) => i.starred);
    return sortIdeas(list, sort);
  }, [pool, categoryFilter, platformFilter, favOnly, sort]);

  const totalStarred = active.filter((i) => i.starred).length;

  // Active category/platform counts for filter badges
  const categoryCounts = useMemo(() => {
    const counts: Partial<Record<IdeaCategory, number>> = {};
    for (const i of pool) counts[i.category] = (counts[i.category] ?? 0) + 1;
    return counts;
  }, [pool]);

  const platformCounts = useMemo(() => {
    const counts: Partial<Record<IdeaPlatform, number>> = {};
    for (const i of pool) counts[i.platform] = (counts[i.platform] ?? 0) + 1;
    return counts;
  }, [pool]);

  // ── Actions ──

  function addIdea(data: {
    text: string;
    url: string;
    category: IdeaCategory;
    platform: IdeaPlatform;
  }) {
    const newIdea: Idea = {
      id: crypto.randomUUID(),
      text: data.text,
      url: data.url,
      category: data.category,
      platform: data.platform,
      starred: false,
      archived: false,
      createdAt: new Date().toISOString(),
    };
    setIdeas((prev) => [newIdea, ...prev]);
    // Switch to active tab if on archived
    if (tab !== "active") setTab("active");
  }

  function toggleStar(id: string) {
    setIdeas((prev) =>
      prev.map((i) => (i.id === id ? { ...i, starred: !i.starred } : i)),
    );
  }

  function archiveIdea(id: string) {
    setIdeas((prev) =>
      prev.map((i) => (i.id === id ? { ...i, archived: true } : i)),
    );
  }

  function restoreIdea(id: string) {
    setIdeas((prev) =>
      prev.map((i) => (i.id === id ? { ...i, archived: false } : i)),
    );
  }

  function deleteIdea(id: string) {
    setIdeas((prev) => prev.filter((i) => i.id !== id));
  }

  function clearFilters() {
    setCategoryFilter("all");
    setPlatformFilter("all");
    setFavOnly(false);
  }

  const hasFilters = categoryFilter !== "all" || platformFilter !== "all" || favOnly;

  return (
    <div className="space-y-8">
      {/* Quick-add bar */}
      <QuickAddBar onAdd={addIdea} />

      {/* Summary row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Ideas
            </CardTitle>
            <Lightbulb className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{active.length}</div>
            <p className="text-xs text-muted-foreground">
              In your swipe file
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Favorites
            </CardTitle>
            <Star className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: "#d97706" }}>
              {totalStarred}
            </div>
            <p className="text-xs text-muted-foreground">
              Starred for priority
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Used / Archived
            </CardTitle>
            <Archive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{archived.length}</div>
            <p className="text-xs text-muted-foreground">
              Moved to used pile
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs: Active / Archived */}
      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="active">
              Active ({active.length})
            </TabsTrigger>
            <TabsTrigger value="archived">
              Used ({archived.length})
            </TabsTrigger>
          </TabsList>

          {/* Sort toggle */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSort((s) => (s === "newest" ? "favorites" : "newest"))}
            className="gap-1.5 text-xs"
          >
            <ArrowUpDown className="h-3 w-3" />
            {sort === "newest" ? "Newest First" : "Favorites First"}
          </Button>
        </div>

        {/* Filters: category */}
        <div className="mt-4 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-muted-foreground mr-1">Category:</span>
            <Button
              variant={categoryFilter === "all" ? "default" : "outline"}
              size="xs"
              onClick={() => setCategoryFilter("all")}
              className="text-xs h-6"
            >
              All
            </Button>
            {IDEA_CATEGORIES.map((cat) => {
              const color = CATEGORY_COLORS[cat];
              const count = categoryCounts[cat] ?? 0;
              if (count === 0 && tab === "active") return null;
              const isActive = categoryFilter === cat;
              return (
                <Button
                  key={cat}
                  variant="outline"
                  size="xs"
                  onClick={() => setCategoryFilter(isActive ? "all" : cat)}
                  className="gap-1 text-xs h-6"
                  style={{
                    borderColor: isActive ? `${color}60` : undefined,
                    background: isActive ? `${color}15` : undefined,
                    color: isActive ? color : undefined,
                  }}
                >
                  {CATEGORY_LABELS[cat]} ({count})
                </Button>
              );
            })}
          </div>

          {/* Filters: platform */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-muted-foreground mr-1">Platform:</span>
            <Button
              variant={platformFilter === "all" ? "default" : "outline"}
              size="xs"
              onClick={() => setPlatformFilter("all")}
              className="text-xs h-6"
            >
              All
            </Button>
            {IDEA_PLATFORMS.map((p) => {
              const color = IDEA_PLATFORM_COLORS[p];
              const count = platformCounts[p] ?? 0;
              if (count === 0 && tab === "active") return null;
              const isActive = platformFilter === p;
              return (
                <Button
                  key={p}
                  variant="outline"
                  size="xs"
                  onClick={() => setPlatformFilter(isActive ? "all" : p)}
                  className="gap-1 text-xs h-6"
                  style={{
                    borderColor: isActive ? `${color}60` : undefined,
                    background: isActive ? `${color}15` : undefined,
                    color: isActive ? color : undefined,
                  }}
                >
                  <span
                    className="inline-block h-1.5 w-1.5 rounded-full"
                    style={{ background: color, opacity: isActive ? 1 : 0.4 }}
                  />
                  {IDEA_PLATFORM_LABELS[p]} ({count})
                </Button>
              );
            })}

            {/* Favorites filter */}
            <span className="mx-1 text-muted-foreground/40">|</span>
            <Button
              variant="outline"
              size="xs"
              onClick={() => setFavOnly((f) => !f)}
              className="gap-1 text-xs h-6"
              style={{
                borderColor: favOnly ? "#d9770699" : undefined,
                background: favOnly ? "#d9770626" : undefined,
                color: favOnly ? "#d97706" : undefined,
              }}
            >
              <Star className="h-3 w-3" fill={favOnly ? "currentColor" : "none"} />
              Favorites
            </Button>

            {hasFilters && (
              <Button
                variant="ghost"
                size="xs"
                onClick={clearFilters}
                className="text-xs text-muted-foreground h-6"
              >
                Clear filters
              </Button>
            )}
          </div>
        </div>

        {/* Active ideas */}
        <TabsContent value="active" className="mt-4">
          {filtered.length > 0 ? (
            <>
              <p className="mb-3 text-xs text-muted-foreground">
                Showing {filtered.length} idea{filtered.length !== 1 ? "s" : ""}
              </p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((idea) => (
                  <IdeaCard
                    key={idea.id}
                    idea={idea}
                    onToggleStar={toggleStar}
                    onArchive={archiveIdea}
                    onDelete={deleteIdea}
                  />
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              message={
                hasFilters
                  ? "No ideas match your filters."
                  : "No ideas yet — start capturing inspiration above!"
              }
              hasFilters={hasFilters}
              onClearFilters={clearFilters}
            />
          )}
        </TabsContent>

        {/* Archived ideas */}
        <TabsContent value="archived" className="mt-4">
          {filtered.length > 0 ? (
            <>
              <p className="mb-3 text-xs text-muted-foreground">
                {filtered.length} used idea{filtered.length !== 1 ? "s" : ""}
              </p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((idea) => (
                  <IdeaCard
                    key={idea.id}
                    idea={idea}
                    onToggleStar={toggleStar}
                    onArchive={restoreIdea}
                    onDelete={deleteIdea}
                  />
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              message="No used ideas yet. Archive ideas when you've used them."
              hasFilters={false}
              onClearFilters={clearFilters}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ── Empty state ──

function EmptyState({
  message,
  hasFilters,
  onClearFilters,
}: {
  message: string;
  hasFilters: boolean;
  onClearFilters: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-border py-16 text-center">
      <Lightbulb className="h-8 w-8 text-muted-foreground/50" />
      <p className="text-sm font-medium text-muted-foreground">{message}</p>
      {hasFilters && (
        <Button variant="outline" size="sm" onClick={onClearFilters}>
          Clear Filters
        </Button>
      )}
    </div>
  );
}
