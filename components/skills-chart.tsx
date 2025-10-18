"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Legend } from "recharts"
import { mockUser } from "@/lib/mock-data"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

export function SkillsChart() {
  const data = mockUser.skills.map((skill) => ({
    name: skill.name,
    current: skill.level,
    target: 5,
  }))

  return (
    <ChartContainer
      config={{
        current: {
          label: "Current Level",
          color: "hsl(var(--primary))",
        },
        target: {
          label: "Target Level",
          color: "hsl(var(--muted))",
        },
      }}
      className="h-[300px] w-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis dataKey="name" className="text-xs" />
          <YAxis domain={[0, 5]} className="text-xs" />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Legend />
          <Bar dataKey="target" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} />
          <Bar dataKey="current" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
