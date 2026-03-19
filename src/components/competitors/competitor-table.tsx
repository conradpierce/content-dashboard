"use client";

import { ArrowUpDown, ArrowUp, ArrowDown, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  PLATFORM_LABELS,
  PLATFORM_COLORS,
} from "@/lib/analytics-data";
import {
  formatFollowers,
  type Competitor,
  type SortField,
  type SortDir,
} from "@/lib/competitor-data";
import { safeFormatDate } from "@/lib/analytics-data";

interface CompetitorTableProps {
  competitors: Competitor[];
  sortField: SortField;
  sortDir: SortDir;
  onSort: (field: SortField) => void;
  onEdit: (competitor: Competitor) => void;
  onDelete: (id: string) => void;
}

function SortIcon({ field, active, dir }: { field: string; active: string; dir: SortDir }) {
  if (field !== active) return <ArrowUpDown className="h-3 w-3 opacity-40" />;
  return dir === "asc" ? (
    <ArrowUp className="h-3 w-3" />
  ) : (
    <ArrowDown className="h-3 w-3" />
  );
}

const columns: { field: SortField; label: string; className?: string }[] = [
  { field: "name", label: "Competitor" },
  { field: "platform", label: "Platform" },
  { field: "followers", label: "Followers", className: "text-right" },
  { field: "avgEngagement", label: "Eng. Rate", className: "text-right" },
  { field: "postsPerWeek", label: "Posts/Wk", className: "text-right" },
  { field: "updatedAt", label: "Updated" },
];

export function CompetitorTable({
  competitors,
  sortField,
  sortDir,
  onSort,
  onEdit,
  onDelete,
}: CompetitorTableProps) {
  if (competitors.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-border py-16 text-center">
        <p className="text-sm font-medium text-muted-foreground">No competitors tracked yet</p>
        <p className="text-xs text-muted-foreground">
          Add your first competitor to start benchmarking.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((col) => (
              <TableHead key={col.field} className={col.className}>
                <button
                  className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
                  onClick={() => onSort(col.field)}
                >
                  {col.label}
                  <SortIcon field={col.field} active={sortField} dir={sortDir} />
                </button>
              </TableHead>
            ))}
            <TableHead className="w-[50px]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {competitors.map((comp) => {
            const color = PLATFORM_COLORS[comp.platform];
            return (
              <TableRow key={comp.id}>
                {/* Name + Handle */}
                <TableCell>
                  <div>
                    <p className="text-sm font-medium">{comp.name}</p>
                    <p className="text-xs text-muted-foreground">{comp.handle}</p>
                  </div>
                </TableCell>

                {/* Platform */}
                <TableCell>
                  <Badge
                    variant="outline"
                    className="text-xs"
                    style={{ borderColor: `${color}40`, color }}
                  >
                    <span
                      className="mr-1.5 inline-block h-2 w-2 rounded-full"
                      style={{ background: color }}
                    />
                    {PLATFORM_LABELS[comp.platform]}
                  </Badge>
                </TableCell>

                {/* Followers */}
                <TableCell className="text-right font-medium tabular-nums">
                  {formatFollowers(comp.followers)}
                </TableCell>

                {/* Engagement */}
                <TableCell className="text-right tabular-nums">
                  <span
                    className={
                      comp.avgEngagement >= 4
                        ? "text-emerald-600"
                        : comp.avgEngagement >= 2
                          ? "text-amber-600"
                          : "text-muted-foreground"
                    }
                  >
                    {comp.avgEngagement}%
                  </span>
                </TableCell>

                {/* Posts per week */}
                <TableCell className="text-right tabular-nums">
                  {comp.postsPerWeek}
                </TableCell>

                {/* Updated */}
                <TableCell className="text-xs text-muted-foreground">
                  {safeFormatDate(comp.updatedAt, "MMM d, yyyy")}
                </TableCell>

                {/* Actions */}
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button variant="ghost" size="icon-xs" className="text-muted-foreground" />
                      }
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onEdit(comp)}>
                        <Pencil className="mr-2 h-3.5 w-3.5" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onDelete(comp.id)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="mr-2 h-3.5 w-3.5" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
