import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { mockPitches } from "@/lib/mock-data"
import { Video, Plus, TrendingUp, Award, Play, ExternalLink } from "lucide-react"
import Link from "next/link"

export default function ShowcasePage() {
  const latestPitch = mockPitches[0]
  const avgConfidence = mockPitches.reduce((acc, p) => acc + p.confidenceScore, 0) / mockPitches.length

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-balance">Showcase Me</h1>
          <p className="mt-2 text-muted-foreground text-pretty">
            Create compelling elevator pitches and build your portfolio to stand out to employers.
          </p>
        </div>

        {/* Stats */}
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pitches Created</CardTitle>
              <Video className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockPitches.length}</div>
              <p className="text-xs text-muted-foreground">Total video pitches</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Confidence</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round(avgConfidence)}%</div>
              <p className="text-xs text-success">+8% from last pitch</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Portfolio Items</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {mockPitches.reduce((acc, p) => acc + p.portfolioItems.length, 0)}
              </div>
              <p className="text-xs text-muted-foreground">Projects showcased</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mb-8 grid gap-4 md:grid-cols-2">
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <Video className="mb-2 h-8 w-8 text-primary" />
              <CardTitle>Record New Pitch</CardTitle>
              <CardDescription>Create a compelling 60-90 second elevator pitch and get AI feedback</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/showcase/record">
                <Button className="w-full">Start Recording</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-accent/20 bg-accent/5">
            <CardHeader>
              <Plus className="mb-2 h-8 w-8 text-accent" />
              <CardTitle>Add Portfolio Item</CardTitle>
              <CardDescription>Showcase your projects and align them with target roles</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/showcase/portfolio/new">
                <Button className="w-full bg-transparent" variant="outline">
                  Add Project
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Latest Pitch */}
        {latestPitch && (
          <div className="mb-8">
            <h2 className="mb-4 text-2xl font-bold">Latest Pitch</h2>
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>Elevator Pitch</CardTitle>
                    <CardDescription>
                      Recorded on {new Date(latestPitch.createdAt).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  <Badge variant="secondary" className="shrink-0 bg-success/10 text-success">
                    {latestPitch.confidenceScore}% Confidence
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Video Placeholder */}
                <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
                  <div className="flex h-full items-center justify-center">
                    <Button size="lg" className="gap-2">
                      <Play className="h-5 w-5" />
                      Play Pitch
                    </Button>
                  </div>
                </div>

                {/* Confidence Score */}
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium">Confidence Score</span>
                    <span className="text-lg font-bold text-success">{latestPitch.confidenceScore}%</span>
                  </div>
                  <Progress value={latestPitch.confidenceScore} className="h-3" />
                </div>

                {/* Transcript */}
                <div>
                  <h3 className="mb-2 text-sm font-semibold">Transcript</h3>
                  <p className="rounded-lg border bg-muted/50 p-4 text-sm">{latestPitch.transcript}</p>
                </div>

                {/* Strengths */}
                <div>
                  <h3 className="mb-3 text-sm font-semibold">Strengths Identified</h3>
                  <div className="flex flex-wrap gap-2">
                    {latestPitch.strengthsIdentified.map((strength) => (
                      <Badge key={strength} variant="outline" className="border-success/30 bg-success/5 text-success">
                        {strength}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Improvements */}
                <div>
                  <h3 className="mb-3 text-sm font-semibold">Suggested Improvements</h3>
                  <ul className="space-y-2">
                    {latestPitch.suggestedImprovements.map((improvement, i) => (
                      <li key={i} className="flex gap-2 text-sm">
                        <span className="text-warning">•</span>
                        <span className="text-muted-foreground">{improvement}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link href={`/showcase/${latestPitch.pitchId}`}>
                  <Button variant="outline" className="w-full bg-transparent">
                    View Full Analysis
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Portfolio */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-bold">Your Portfolio</h2>
            <Link href="/showcase/portfolio/new">
              <Button variant="outline" className="gap-2 bg-transparent">
                <Plus className="h-4 w-4" />
                Add Project
              </Button>
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {mockPitches
              .flatMap((p) => p.portfolioItems)
              .map((item, i) => (
                <Card key={i} className="flex flex-col">
                  <CardHeader>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                    <CardDescription className="line-clamp-2">{item.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col justify-between gap-4">
                    <div>
                      <p className="mb-2 text-sm font-medium">Aligned Roles</p>
                      <div className="flex flex-wrap gap-2">
                        {item.alignedRoles.map((role) => (
                          <Badge key={role} variant="secondary">
                            {role}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Button variant="outline" className="w-full gap-2 bg-transparent" asChild>
                      <a href={item.url} target="_blank" rel="noopener noreferrer">
                        View Project
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>
      </main>
    </div>
  )
}
