"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { type TimelinePoint, safeFormatDate } from "@/lib/analytics-data";

export function FollowersChart({ data }: { data: TimelinePoint[] }) {
  const chartData = data
    .filter((d) => d.date != null)
    .map((d) => ({
      date: d.date,
      label: safeFormatDate(d.date),
      followers: d.value,
    }));

  const minVal = Math.min(...data.map((d) => d.value));
  const maxVal = Math.max(...data.map((d) => d.value));
  const padding = Math.max(Math.round((maxVal - minVal) * 0.1), 50);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Follower Growth</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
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
                domain={[minVal - padding, maxVal + padding]}
                tickFormatter={(v: number) =>
                  v >= 1000 ? `${(v / 1000).toFixed(1)}K` : String(v)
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
                  "Followers",
                ]}
              />
              <Line
                type="monotone"
                dataKey="followers"
                stroke="hsl(142 71% 45%)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: "hsl(142 71% 45%)" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
