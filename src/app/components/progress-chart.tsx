"use client";

import React, { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";
import { SessionData } from "@/lib/db";

interface ProgressChartProps {
  sessions: SessionData[];
}

export function ProgressChart({ sessions }: ProgressChartProps) {
  const chartData = useMemo(() => {
    // We want to show the oldest first, left to right, up to the last 10 sessions
    const sorted = [...sessions].sort((a, b) => {
      const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
      const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
      return dateA.getTime() - dateB.getTime();
    });

    // Take the most recent 10
    const recent = sorted.slice(-10);

    return recent.map((s, idx) => {
      const date = s.createdAt?.toDate ? s.createdAt.toDate() : new Date(s.createdAt);
      return {
        name: `Session ${idx + 1}`,
        date: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        Grammar: s.avgGrammar,
        Fluency: s.avgFluency,
      };
    });
  }, [sessions]);

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
        Complete some practice sessions to see your progress!
      </div>
    );
  }

  return (
    <div className="h-64 w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis 
            dataKey="date" 
            stroke="#64748b" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false}
            dy={10}
          />
          <YAxis 
            stroke="#64748b" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false}
            domain={[0, 10]}
            ticks={[0, 2, 4, 6, 8, 10]}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0A0B14",
              border: "1px solid rgba(147,51,234,0.3)",
              borderRadius: "12px",
              boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
              color: "#f8fafc"
            }}
            itemStyle={{ fontSize: "14px", fontWeight: "bold" }}
          />
          <Legend wrapperStyle={{ paddingTop: "20px", fontSize: "14px" }} />
          <Line 
            type="monotone" 
            dataKey="Grammar" 
            stroke="#22c55e" 
            strokeWidth={3}
            dot={{ r: 4, fill: "#22c55e", strokeWidth: 2, stroke: "#0A0B14" }}
            activeDot={{ r: 6, fill: "#22c55e", stroke: "#fff" }}
          />
          <Line 
            type="monotone" 
            dataKey="Fluency" 
            stroke="#3b82f6" 
            strokeWidth={3}
            dot={{ r: 4, fill: "#3b82f6", strokeWidth: 2, stroke: "#0A0B14" }}
            activeDot={{ r: 6, fill: "#3b82f6", stroke: "#fff" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
