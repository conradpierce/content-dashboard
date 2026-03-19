"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { type TimelinePoint, safeFormatDate } from "@/lib/analytics-data";

export function ImpressionsChart({ data }: { data: TimelinePoint[] }) {
  const chartData = data
    .filter((d) => d.date != null)
    .map((d) => ({
      date: d.date,
      label: safeFormatDate(d.date),
      impressions: d.value,
    }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Impressions Over Time</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 88%)" />
              <XAxis
                dataKey="label"
                tick={{ fill: "hsl(0 0% 45%)", fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: "hsl(0 0% 82%)" }}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: "hsl(0 0% 45%)", fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: "hsl(0 0% 82%)" }}
                tickFormatter={(v: number) =>
                  v >= 1000 ? `${(v / 1000).toFixed(0)}K` : String(v)
                }
              />
              <Tooltip
                contentStyle={{
                  background: "hsl(0 0% 100%)",
                  border: "1px solid hsl(0 0% 88%)",
                  borderRadius: "8px",
                  color: "hsl(0 0% 15%)",
                  fontSize: 13,
                }}
                formatter={(value) => [
                  Number(value).toLocaleString(),
                  "Impressions",
                ]}
              />
              <Bar
                dataKey="impressions"
                fill="hsl(217 91% 60%)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
