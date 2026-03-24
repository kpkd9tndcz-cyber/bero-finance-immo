"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@/lib/format";
import type { ChartPoint } from "@/lib/types";

export function FinanceChart({
  data,
  dataKey = "valeur",
}: {
  data: ChartPoint[];
  dataKey?: string;
}) {
  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 0, left: -24, bottom: 0 }}>
          <CartesianGrid stroke="rgba(24,32,38,0.08)" strokeDasharray="4 4" />
          <XAxis dataKey="label" stroke="#6a737a" tickLine={false} axisLine={false} />
          <YAxis
            stroke="#6a737a"
            tickLine={false}
            axisLine={false}
            tickFormatter={(value: number) => formatCurrency(value)}
          />
          <Tooltip
            formatter={(value: number) => formatCurrency(value)}
            contentStyle={{
              borderRadius: "18px",
              border: "1px solid rgba(24,32,38,0.08)",
              boxShadow: "0 24px 80px rgba(34, 44, 52, 0.12)",
            }}
          />
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke="#0e5c4a"
            strokeWidth={3}
            dot={{ r: 4, fill: "#0e5c4a" }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
