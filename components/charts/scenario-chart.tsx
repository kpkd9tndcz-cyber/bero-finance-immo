"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@/lib/format";

type ScenarioChartItem = {
  nom: string;
  projection5Ans: number;
  projection10Ans: number;
};

export function ScenarioChart({ data }: { data: ScenarioChartItem[] }) {
  return (
    <div className="h-96">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 0, left: -24, bottom: 0 }}>
          <CartesianGrid stroke="rgba(24,32,38,0.08)" strokeDasharray="4 4" />
          <XAxis dataKey="nom" stroke="#6a737a" tickLine={false} axisLine={false} />
          <YAxis
            stroke="#6a737a"
            tickLine={false}
            axisLine={false}
            tickFormatter={(value: number) => formatCurrency(value)}
          />
          <Tooltip formatter={(value: number) => formatCurrency(value)} />
          <Bar dataKey="projection5Ans" fill="#0e5c4a" radius={[10, 10, 0, 0]} />
          <Bar dataKey="projection10Ans" fill="#b07a3f" radius={[10, 10, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
