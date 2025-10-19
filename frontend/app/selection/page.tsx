"use client"

import { useEffect, useState } from "react"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { readSelection, removeFromSelection, SelectedJob } from "@/lib/selection"
import Link from "next/link"

export default function SelectionPage() {
  const [items, setItems] = useState<SelectedJob[]>([])
  const [selected, setSelected] = useState<SelectedJob | null>(null)

  useEffect(() => {
    setItems(readSelection())
  }, [])

  function handleRemove(id: string) {
    setItems(removeFromSelection(id))
    if (selected?.id === id) setSelected(null)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Sticky header so top buttons remain visible while scrolling */}
        <div className="sticky top-0 z-20 mb-6 bg-card/80 backdrop-blur-sm py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">My Selection List</h1>
            <div className="flex items-center gap-3">
              <Link href="/recommendations">
                <Button variant="ghost">Back to Recommendations</Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="md:col-span-2">
            {items.length === 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>No selections yet</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Use "Activate Reflection Mode" on a job to add it here for calm evaluation.</p>
                </CardContent>
              </Card>
            )}

            <div className="space-y-4">
              {items.map((job) => (
                <Card key={job.id} className="overflow-hidden">
                  <CardContent className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold">{job.title}</h3>
                      <p className="text-sm text-muted-foreground">{job.company} • {job.location}</p>
                      <p className="mt-2 text-sm">{job.description}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <Button onClick={() => setSelected(job)}>Open Reflection</Button>
                      <Button variant="destructive" onClick={() => handleRemove(job.id)}>Remove</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Reflection Panel</CardTitle>
              </CardHeader>
              <CardContent>
                {!selected && <p className="text-sm text-muted-foreground">Select an offer to view the reflection insights.</p>}

                {selected && (
                  <div>
                    <h4 className="font-semibold">AI Reflection Summary (stub)</h4>
                    <p className="mt-2 text-sm">Pros: This company aligns well with your frontend skills.</p>
                    <p className="mt-2 text-sm">Cons: May require relocation or async communication challenges.</p>
                    <p className="mt-2 text-sm">Cultural Fit Index: 78/100</p>
                    <p className="mt-2 text-sm">Career Alignment Forecast: Medium-High growth potential.</p>

                    <div className="mt-4 flex gap-2">
                      <Button>Set Reminder (48h)</Button>
                      <Button variant="secondary">Mark Decision</Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="mt-4">
              <CardHeader>
                <CardTitle>How Reflection Mode works</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Reflection Mode temporarily holds offers so you can review them with AI-generated, empathetic insights. This is a local prototype; no data is sent to any external service.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
