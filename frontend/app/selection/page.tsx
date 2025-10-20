"use client"

import { useEffect, useState, useRef } from "react"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { readSelection, removeFromSelection, SelectedJob } from "@/lib/selection"
import Link from "next/link"
import { DialogFooter } from "@/components/ui/dialog"
import { mockRecommendations } from "@/lib/mock-data"
import reflections from "@/lib/reflections.json"
import { Progress } from "@/components/ui/progress"

// local keyframes for spinning outer ring
const styleEl = `
@keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
`

export default function SelectionPage() {
  const [items, setItems] = useState<SelectedJob[]>([])
  const [selected, setSelected] = useState<SelectedJob | null>(null)

  // Reflection dialog state
  const [dialogOpen, setDialogOpen] = useState(false)
  const [loadingPercent, setLoadingPercent] = useState(0)
  const [activeForReflection, setActiveForReflection] = useState<SelectedJob | null>(null)
  const [reflection, setReflection] = useState<any | null>(null)
  const [latestReflection, setLatestReflection] = useState<any | null>(null)
  const [displayedCultural, setDisplayedCultural] = useState<number>(0)
  const progressRef = useRef<number | null>(null)

  useEffect(() => {
    setItems(readSelection())
  }, [])

  function handleRemove(id: string) {
    setItems(removeFromSelection(id))
    if (selected?.id === id) setSelected(null)
  }

  function buildReflectionFor(job: SelectedJob) {
    // Try to find full job info from mockRecommendations by id
    const full = mockRecommendations.find((j) => j.jobId === job.id)
    const title = full?.title ?? job.title
    const company = full?.company ?? job.company
    const description = full?.description ?? job.description ?? ""
    const match = full?.matchPercentage ?? undefined
    const matchingSkills = full?.matchingSkills ?? []
    const missing = full?.missingSkills ?? []

    const pros = [] as string[]
    const cons = [] as string[]

    if (matchingSkills.length > 0) pros.push(`Strong match on skills: ${matchingSkills.slice(0, 4).join(", ")}`)
    if (match) pros.push(`Overall match score: ${match}%`)
    if (description) pros.push(`Role summary: ${description}`)

    if (missing.length > 0) cons.push(`Skills to develop: ${missing.map((m) => m.skillName).slice(0, 3).join(", ")}`)
    if (!match) cons.push("Limited data on fit; consider clarifying role responsibilities.")

    const culturalFitScore = Math.min(90, Math.max(50, Math.floor((matchingSkills.length / Math.max(1, matchingSkills.length + missing.length)) * 100)))

    const forecast = match ? (match >= 90 ? "High growth potential — strong alignment with your goals." : match >= 80 ? "Medium-High potential with focused upskilling." : "Moderate potential; consider skill-building or mentoring.") : "Unclear — gather more info."

    const emotionalGuidance = match && match >= 90 ? "You can feel confident taking time to reflect — this looks like a strong fit." : "Take a short break, list your top 3 priorities for the role (growth, stability, culture), and compare them to this offer."

    return {
      title,
      company,
      description,
      pros,
      cons,
      culturalFitScore,
      forecast,
      emotionalGuidance,
    }
  }

  function startGenerateReflection(job: SelectedJob) {
    // clear any previous
    if (progressRef.current) {
      window.clearInterval(progressRef.current)
      progressRef.current = null
    }

    setActiveForReflection(job)
    setReflection(null)
    setLoadingPercent(0)
    setDialogOpen(false)

    // Simulate progress
    let pct = 0
    // slightly faster, smooth progress
    progressRef.current = window.setInterval(() => {
      const step = Math.max(5, Math.floor(Math.random() * 10))
      pct = Math.min(100, pct + step)
      setLoadingPercent(pct)
      if (pct >= 100) {
        if (progressRef.current) {
          window.clearInterval(progressRef.current)
          progressRef.current = null
        }
        // Build reflection result using a random template
        const template = reflections[Math.floor(Math.random() * reflections.length)]
        const jobFull = mockRecommendations.find((j) => j.jobId === job.id)
        const merged = {
          ...template,
          title: jobFull?.title ?? job.title,
          company: jobFull?.company ?? job.company,
          description: jobFull?.description ?? job.description,
          pros: [
            ...(template.pros ?? []),
            ...(jobFull?.matchingSkills?.length ? [`Skills matched: ${jobFull.matchingSkills.slice(0, 4).join(", ")}`] : []),
            ...(jobFull?.matchPercentage ? [`Match score: ${jobFull.matchPercentage}%`] : []),
          ],
          cons: [
            ...(template.cons ?? []),
            ...(jobFull?.missingSkills?.length ? [`Skills to develop: ${jobFull.missingSkills.map((m) => m.skillName).slice(0, 3).join(", ")}`] : []),
          ],
          culturalFitScore: Math.min(95, Math.max(45, Math.floor(Math.random() * 30) + 60)),
          // support both keys so dialog and panel can read the emotional guidance
          emotional: template.emotional ?? "",
          emotionalGuidance: template.emotional ?? "",
        }
        setReflection(merged)
        setLatestReflection(merged)
        // small delay for realism then open dialog
        setTimeout(() => setDialogOpen(true), 200)
      }
    }, 200)
  }

  // Animate cultural fit when reflection or dialog opens
  useEffect(() => {
    if (!reflection || !dialogOpen) return
    const target = Math.min(100, reflection.culturalFitScore ?? 75)
    setDisplayedCultural(0)
    let current = 0
    const anim = window.setInterval(() => {
      // approach target with easing
      const diff = target - current
      const step = Math.max(1, Math.ceil(diff * 0.2))
      current = Math.min(target, current + step)
      setDisplayedCultural(current)
      if (current >= target) window.clearInterval(anim)
    }, 40)
    return () => window.clearInterval(anim)
  }, [reflection, dialogOpen])

  // Animate displayedCultural when latestReflection changes (right panel)
  useEffect(() => {
    if (!latestReflection) return
    const target = Math.min(100, latestReflection.culturalFitScore ?? 75)
    setDisplayedCultural(0)
    let current = 0
    const anim = window.setInterval(() => {
      const diff = target - current
      const step = Math.max(1, Math.ceil(diff * 0.18))
      current = Math.min(target, current + step)
      setDisplayedCultural(current)
      if (current >= target) window.clearInterval(anim)
    }, 60)
    return () => window.clearInterval(anim)
  }, [latestReflection])

  return (
    <div className="min-h-screen bg-background">
      {/* inject local keyframes so the outer ring animation works without global CSS changes */}
      <style dangerouslySetInnerHTML={{ __html: styleEl }} />
      <Navigation />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Sticky header so top buttons remain visible while scrolling */}
        <div className="sticky top-0 z-20 mb-6 bg-card/80 backdrop-blur-sm py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">My Reflection List</h1>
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
                    <div className="flex shrink-0 flex-col items-end gap-2 w-40">
                      <Button onClick={() => startGenerateReflection(job)}>{activeForReflection?.id === job.id && loadingPercent < 100 ? `Generating ${loadingPercent}%` : "Generate Reflection"}</Button>
                      <Button variant="destructive" onClick={() => handleRemove(job.id)}>Remove</Button>
                    </div>
                  </CardContent>

                  {/* Inline progress when generating for this item */}
                  {activeForReflection?.id === job.id && loadingPercent > 0 && loadingPercent < 100 && (
                    <div className="px-4 pb-4">
                      <Progress value={loadingPercent} className="h-2" />
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>

          <div>
            <Card className="w-full">
              <CardHeader>
                <CardTitle>Reflection Panel</CardTitle>
              </CardHeader>
              <CardContent>
                {!latestReflection && <p className="text-sm text-muted-foreground">Select an offer or generate a reflection to view AI insights here.</p>}

                {latestReflection && (
                  <div className="space-y-4">
                    <h4 className="font-semibold text-lg">{latestReflection.title} <span className="ml-1">✨</span></h4>
                    <p className="text-sm text-muted-foreground">{latestReflection.company}</p>
                    <p className="text-sm mt-2">{latestReflection.description}</p>

                    <div>
                      <h5 className="text-sm font-semibold mt-2">Top Pros ✨</h5>
                      <ul className="mt-1 list-disc pl-5 text-sm">
                        {latestReflection.pros.slice(0, 3).map((p: string, i: number) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h5 className="text-sm font-semibold mt-2">Top Risks ⚠️</h5>
                      <ul className="mt-1 list-disc pl-5 text-sm">
                        {latestReflection.cons.slice(0, 3).map((c: string, i: number) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-2 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-semibold">Cultural Fit ❤️</p>
                        <p className="text-2xl font-bold">{latestReflection.culturalFitScore}/100</p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Career Forecast 🔮</p>
                        <p className="text-sm">{latestReflection.forecast}</p>
                      </div>
                    </div>

                    <div>
                      <h5 className="text-sm font-semibold mt-2">Emotional Guidance 💬</h5>
                      <p className="text-sm text-muted-foreground mt-1">{latestReflection.emotional}</p>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <Button onClick={() => {
                        // placeholder: mark as read or schedule follow-up
                      }}>Set Reminder (48h)</Button>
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
        {/* Reflection Modal (plain JSX to avoid positioning issues) */}
        {dialogOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <div className="absolute inset-0 bg-black/50" onClick={() => setDialogOpen(false)} />
            <div className="relative w-[92vw] max-w-5xl h-[88vh] bg-popover/95 rounded-xl shadow-2xl overflow-hidden">
              {/* Close button top-right */}
              <button
                aria-label="Close"
                onClick={() => setDialogOpen(false)}
                className="absolute top-3 right-3 z-40 inline-flex items-center justify-center h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 text-muted-foreground"
              >
                ✕
              </button>

              <div className="h-full flex flex-col">
                <div className="px-8 pt-6 pb-2">
                  <div className="p-0">
                    <div className="flex items-center gap-3 pr-12">
                      <span className="text-2xl">🧘‍♀️</span>
                      <h2 className="text-lg font-semibold">{reflection?.title ?? "Reflection"}</h2>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{reflection?.company}</p>
                  </div>
                </div>

                <div className="flex-1 overflow-auto px-8 pb-8">
                  {!reflection && (
                    <div className="py-6">
                      <p>Preparing reflection...</p>
                      <Progress value={loadingPercent} className="mt-4" />
                    </div>
                  )}

                  {reflection && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      <div className="lg:col-span-7 space-y-6 pr-4">
                        <div>
                          <h4 className="text-sm font-semibold">Why this offer matters</h4>
                          <p className="text-sm text-muted-foreground mt-2">{reflection.description}</p>
                        </div>

                        <div>
                          <h4 className="text-lg font-semibold">Pros ✨</h4>
                          <ul className="mt-2 list-disc pl-5 text-base">
                            {reflection.pros.map((p: string, i: number) => (
                              <li key={i} className="mb-1">{p}</li>
                            ))}
                          </ul>
                          <p className="mt-2 text-sm text-muted-foreground">Summary: {reflection.pros.join(' • ')}</p>
                        </div>

                        <div>
                          <h4 className="text-lg font-semibold">Cons / Risks ⚠️</h4>
                          <ul className="mt-2 list-disc pl-5 text-base">
                            {reflection.cons.map((c: string, i: number) => (
                              <li key={i} className="mb-1">{c}</li>
                            ))}
                          </ul>
                          <p className="mt-2 text-sm text-muted-foreground">Key concerns: {reflection.cons.join(' • ')}</p>
                        </div>
                      </div>

                      <div className="lg:col-span-5 space-y-4 pl-4">
                        <div className="flex items-start gap-6">
                          {/* Circular progress */}
                            <div className="flex-shrink-0 flex items-center justify-center">
                            <svg width="120" height="120" viewBox="0 0 120 120">
                              <defs>
                                <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="0%">
                                  <stop offset="0%" stopColor="#ffb3d6" />
                                  <stop offset="100%" stopColor="#ff7ab6" />
                                </linearGradient>
                              </defs>
                              <circle cx="60" cy="60" r="52" stroke="#fff3f8" strokeWidth="10" fill="none" />
                              <circle
                                cx="60"
                                cy="60"
                                r="52"
                                stroke="url(#g1)"
                                strokeWidth="10"
                                strokeLinecap="round"
                                fill="none"
                                strokeDasharray={Math.PI * 2 * 52}
                                strokeDashoffset={((100 - displayedCultural) / 100) * Math.PI * 2 * 52}
                                style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(.2,.9,.2,1)' }}
                              />
                              {/* outer animated pink ring for emphasis */}
                              <circle
                                cx="60"
                                cy="60"
                                r="60"
                                stroke="#ff9ccf"
                                strokeWidth="4"
                                strokeOpacity="0.18"
                                fill="none"
                                style={{ transformOrigin: '60px 60px', animation: 'spin 6s linear infinite' }}
                              />
                              <text x="60" y="66" textAnchor="middle" fontSize="20" fontWeight={700} fill="#3b0b2b">{displayedCultural}%</text>
                            </svg>
                          </div>

                          <div className="flex-1">
                            <p className="text-sm font-semibold">Cultural Fit ❤️</p>
                            <p className="text-3xl font-extrabold mt-2">{displayedCultural}/100</p>
                            <p className="text-sm text-muted-foreground mt-3">{reflection.culture}</p>
                          </div>
                        </div>

                        <div className="bg-white/5 p-4 rounded-md">
                          <p className="text-sm font-semibold">Career Forecast 🔮</p>
                          <p className="text-sm mt-2">{reflection.forecast}</p>
                        </div>

                        <div className="mt-3">
                          <h5 className="text-sm font-semibold">Emotional Guidance 💬</h5>
                          <p className="text-sm text-muted-foreground mt-2">{reflection.emotionalGuidance}</p>
                        </div>

                        <div className="mt-6">
                          <DialogFooter>
                            <div className="flex gap-4">
                              <Button className="px-6 py-2 bg-pink-400 text-white" onClick={() => setDialogOpen(false)}>Close</Button>
                              <Button variant="secondary" className="px-4 py-2">Mark Decision</Button>
                            </div>
                          </DialogFooter>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
