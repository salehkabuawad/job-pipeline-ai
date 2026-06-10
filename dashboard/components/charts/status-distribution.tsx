"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend
} from "recharts";

const COLORS: Record<string, string> = {
  applied: "#22c55e",
  interview: "#3b82f6",
  offer: "#a855f7",
  rejected: "#ef4444",
  queued: "#eab308",
  "packet-generated": "#06b6d4",
  applying: "#f97316",
  "phone-screen": "#0ea5e9",
  "final-round": "#6366f1",
  new: "#71717a"
};

export function StatusDistribution({
  data
}: {
  data: { label: string; count: number }[];
}) {
  if (!data.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        No data
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={256}>
      <PieChart>
        <Pie
          data={data}
          dataKey="count"
          nameKey="label"
          innerRadius={55}
          outerRadius={90}
          paddingAngle={2}
        >
          {data.map((entry) => (
            <Cell
              key={entry.label}
              fill={COLORS[entry.label] || "#71717a"}
              stroke="transparent"
            />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: "hsl(240 8% 6%)",
            border: "1px solid hsl(240 4% 16%)",
            borderRadius: 8,
            fontSize: 12
          }}
        />
        <Legend
          wrapperStyle={{ fontSize: 12, textTransform: "capitalize" }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
