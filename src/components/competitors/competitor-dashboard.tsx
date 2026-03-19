"use client";

import { useState, useMemo } from "react";
import { Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  PLATFORM_LABELS,
  PLATFORM_COLORS,
  type Platform,
} from "@/lib/analytics-data";
import {
  SEED_COMPETITORS,
  sortCompetitors,
  formatFollowers,
  type Competitor,
  type SortField,
  type SortDir,
} from "@/lib/competitor-data";
import { CompetitorForm } from "./competitor-form";
import { CompetitorTable } from "./competitor-table";

export function CompetitorDashboard() {
  const [competitors, setCompetitors] = useState<Competitor[]>(SEED_COMPETITORS);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Competitor | null>(null);
  const [sortField, setSortField] = useState<SortField>("followers");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [platformFilter, setPlatformFilter] = useState<Platform | "all">("all");

  // Derived
  const filtered = useMemo(() => {
    const list =
      platformFilter === "all"
        ? competitors
        : competitors.filter((c) => c.platform === platformFilter);
    return sortCompetitors(list, sortField, sortDir);
  }, [competitors, platformFilter, sortField, sortDir]);

  const platformCounts = useMemo(() => {
    const counts: Partial<Record<Platform, number>> = {};
    for (const c of competitors) {
      counts[c.platform] = (counts[c.platform] ?? 0) + 1;
    }
    return counts;
  }, [competitors]);

  const activePlatforms = Object.keys(platformCounts) as Platform[];

  // Summary stats
  const avgFollowers =
    competitors.length > 0
      ? Math.round(competitors.reduce((s, c) => s + c.followers, 0) / competitors.length)
      : 0;
  const avgEngagement =
    competitors.length > 0
      ? Math.round(
          (competitors.reduce((s, c) => s + c.avgEngagement, 0) / competitors.length) * 100,
        ) / 100
      : 0;
  const avgFrequency =
    competitors.length > 0
      ? Math.round(
          (competitors.reduce((s, c) => s + c.postsPerWeek, 0) / competitors.length) * 10,
        ) / 10
      : 0;

  function handleSort(field: SortField) {
    if (field === sortField) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "name" || field === "platform" ? "asc" : "desc");
    }
  }

  function addCompetitor(data: Omit<Competitor, "id" | "addedAt" | "updatedAt">) {
    const now = new Date().toISOString();
    setCompetitors((prev) => [
      {
        ...data,
        id: crypto.randomUUID(),
        addedAt: now,
        updatedAt: now,
      },
      ...prev,
    ]);
  }

  function updateCompetitor(data: Omit<Competitor, "id" | "addedAt" | "updatedAt">) {
    if (!editing) return;
    setCompetitors((prev) =>
      prev.map((c) =>
        c.id === editing.id
          ? { ...c, ...data, updatedAt: new Date().toISOString() }
          : c,
      ),
    );
    setEditing(null);
  }

  function deleteCompetitor(id: string) {
    setCompetitors((prev) => prev.filter((c) => c.id !== id));
  }

  function openEdit(comp: Competitor) {
    setEditing(comp);
    setFormOpen(true);
  }

  function openAdd() {
    setEditing(null);
    setFormOpen(true);
  }

  return (
    <div className="space-y-8">
      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tracked Competitors
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{competitors.length}</div>
            <p className="text-xs text-muted-foreground">
              Across {activePlatforms.length} platform{activePlatforms.length !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg Followers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatFollowers(avgFollowers)}</div>
            <p className="text-xs text-muted-foreground">
              {avgEngagement}% avg engagement
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg Posting Frequency
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgFrequency}</div>
            <p className="text-xs text-muted-foreground">Posts per week</p>
          </CardContent>
        </Card>
      </div>

      {/* Toolbar: filters + add button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            variant={platformFilter === "all" ? "default" : "outline"}
            size="xs"
            onClick={() => setPlatformFilter("all")}
            className="text-xs"
          >
            All ({competitors.length})
          </Button>
          {activePlatforms.map((p) => {
            const color = PLATFORM_COLORS[p];
            const isActive = platformFilter === p;
            return (
              <Button
                key={p}
                variant="outline"
                size="xs"
                onClick={() => setPlatformFilter(isActive ? "all" : p)}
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
                {PLATFORM_LABELS[p]} ({platformCounts[p] ?? 0})
              </Button>
            );
          })}
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" />
          Add Competitor
        </Button>
      </div>

      {/* Notes peek — show notes for filtered competitors if present */}
      {filtered.some((c) => c.notes) && (
        <div className="rounded-lg border border-border p-3">
          <p className="mb-2 text-xs font-medium text-muted-foreground">Quick Notes</p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {filtered
              .filter((c) => c.notes)
              .map((c) => (
                <div key={c.id} className="rounded-md bg-muted/30 p-2">
                  <p className="text-xs font-medium">{c.name}</p>
                  <p className="text-xs text-muted-foreground line-clamp-2">{c.notes}</p>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Table */}
      <CompetitorTable
        competitors={filtered}
        sortField={sortField}
        sortDir={sortDir}
        onSort={handleSort}
        onEdit={openEdit}
        onDelete={deleteCompetitor}
      />

      {/* Form dialog */}
      <CompetitorForm
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
        onSubmit={editing ? updateCompetitor : addCompetitor}
        initial={editing}
      />
    </div>
  );
}
