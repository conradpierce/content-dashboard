"use client";

import { useState, useCallback } from "react";
import { subDays, format as fmtDate } from "date-fns";
import type { DateRange } from "react-day-picker";
import { FileText, Loader2, ClipboardCopy, Check, AlertTriangle } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BRAND_CONFIG, type BrandKey } from "@/lib/analytics-data";
import { DateRangePicker } from "@/components/analytics/date-range-picker";
import {
  generateReport,
  reportToText,
  type ReportData,
  type TimePeriod,
} from "@/lib/report-data";
import { ReportView } from "./report-view";

export function ReportsDashboard() {
  const [brand, setBrand] = useState<BrandKey>("tx3_funding");
  const [period, setPeriod] = useState<TimePeriod>("7d");
  const [customRange, setCustomRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const getDateRange = useCallback((): { from: Date; to: Date } | null => {
    const now = new Date();
    if (period === "7d") return { from: subDays(now, 7), to: now };
    if (period === "30d") return { from: subDays(now, 30), to: now };
    if (period === "custom" && customRange?.from && customRange?.to) {
      return { from: customRange.from, to: customRange.to };
    }
    return null;
  }, [period, customRange]);

  async function handleGenerate() {
    const range = getDateRange();
    if (!range) return;

    setLoading(true);
    try {
      const result = await generateReport(brand, range.from, range.to);
      setReport(result);
    } catch {
      // generateReport handles its own fallbacks, but just in case
      setReport(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleExport() {
    if (!report) return;
    const text = reportToText(report);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: select a textarea
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  const canGenerate = period !== "custom" || (customRange?.from && customRange?.to);

  return (
    <div className="space-y-8">
      {/* Toolbar */}
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="flex flex-col gap-4">
          {/* Row 1: Brand + Period + Custom date picker */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
            <Select value={brand} onValueChange={(v) => setBrand(v as BrandKey)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select brand" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tx3_funding">{BRAND_CONFIG.tx3_funding.label}</SelectItem>
                <SelectItem value="tx3_markets">{BRAND_CONFIG.tx3_markets.label}</SelectItem>
              </SelectContent>
            </Select>

            <Select value={period} onValueChange={(v) => setPeriod(v as TimePeriod)}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 Days</SelectItem>
                <SelectItem value="30d">Last 30 Days</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectContent>
            </Select>

            {period === "custom" && (
              <DateRangePicker
                dateRange={customRange}
                onDateRangeChange={setCustomRange}
              />
            )}
          </div>

          {/* Row 2: Generate + Export buttons */}
          <div className="flex items-center gap-3">
            <Button onClick={handleGenerate} disabled={loading || !canGenerate}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
              {loading ? "Generating…" : "Generate Report"}
            </Button>

            {report && (
              <Button variant="outline" onClick={handleExport} className="gap-2">
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    Copied!
                  </>
                ) : (
                  <>
                    <ClipboardCopy className="h-4 w-4" />
                    Export to Clipboard
                  </>
                )}
              </Button>
            )}

            {report?.usingSample && (
              <Badge
                variant="outline"
                className="gap-1 text-xs text-amber-600 border-amber-200"
              >
                <AlertTriangle className="h-3 w-3" />
                Sample data
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Fetching data and comparing periods…
            </p>
          </div>
        </div>
      )}

      {/* Empty state — no report generated yet */}
      {!loading && !report && (
        <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-border py-20 text-center">
          <FileText className="h-12 w-12 text-muted-foreground/40" />
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              No report generated yet
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Select a brand and time period, then click Generate Report.
            </p>
          </div>
        </div>
      )}

      {/* Report view */}
      {!loading && report && <ReportView report={report} />}
    </div>
  );
}
