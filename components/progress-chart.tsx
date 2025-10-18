"use client"

import { Line, LineChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Legend } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const data = [
  { date: "Week 1", confidence: 60, interviews: 3.5, pitches: 65 },
  { date: "Week 2", confidence: 65, interviews: 3.8, pitches: 70 },
  { date: "Week 3", confidence: 70, interviews: 4.0, pitches: 72 },
  { date: "Week 4", confidence: 78, interviews: 4.5, pitches: 78 },
]

export function ProgressChart() {
  return (
    <ChartContainer
      config={{
        confidence: {
          label: "Confidence Score",
          color: "hsl(var(--primary))",
        },
        interviews: {
          label: "Interview Score",
          color: "hsl(var(--success))",
        },
        pitches: {
          label: "Pitch Score",
          color: "hsl(var(--accent))",
        },
      }}
      className="h-[300px] w-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis dataKey="date" className="text-xs" />
          <YAxis domain={[0, 100]} className="text-xs" />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Legend />
          <Line
            type="monotone"
            dataKey="confidence"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            dot={{ fill: "hsl(var(--primary))" }}
          />
          <Line
            type="monotone"
            dataKey="interviews"
            stroke="hsl(var(--success))"
            strokeWidth={2}
            dot={{ fill: "hsl(var(--success))" }}
          />
          <Line
            type="monotone"
            dataKey="pitches"
            stroke="hsl(var(--accent))"
            strokeWidth={2}
            dot={{ fill: "hsl(var(--accent))" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
