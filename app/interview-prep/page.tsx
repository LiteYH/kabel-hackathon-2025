import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { mockInterviews } from "@/lib/mock-data"
import { Briefcase, Play, Clock, TrendingUp, Award, BookOpen, Heart } from "lucide-react"
import Link from "next/link"

export default function InterviewPrepPage() {
  const recentInterviews = mockInterviews.slice(0, 3)
  const avgScore = mockInterviews.reduce((acc, i) => acc + (i.overallScore || 0), 0) / mockInterviews.length

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-balance">Interview Prep Hub</h1>
          <p className="mt-2 text-muted-foreground text-pretty">
            Build confidence with AI-powered mock interviews, anxiety coaching, and personalized feedback.
          </p>
        </div>

        {/* Stats Overview */}
        <div className="mb-8 grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Interviews Completed</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockInterviews.length}</div>
              <p className="text-xs text-muted-foreground">Total practice sessions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgScore.toFixed(1)}/5</div>
              <p className="text-xs text-success">+0.5 from last week</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Practice Time</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockInterviews.reduce((acc, i) => acc + i.duration, 0)} min</div>
              <p className="text-xs text-muted-foreground">Total practice time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Confidence Level</CardTitle>
              <Heart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">78%</div>
              <p className="text-xs text-success">Growing steadily</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mb-8 grid gap-4 md:grid-cols-2">
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <Play className="mb-2 h-8 w-8 text-primary" />
              <CardTitle>Start New Mock Interview</CardTitle>
              <CardDescription>
                Practice with AI-powered adaptive questions tailored to your target roles
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/interview-prep/new">
                <Button className="w-full">Start Interview</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-accent/20 bg-accent/5">
            <CardHeader>
              <Heart className="mb-2 h-8 w-8 text-accent" />
              <CardTitle>Anxiety Coaching</CardTitle>
              <CardDescription>Learn techniques to manage interview anxiety and build confidence</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/interview-prep/anxiety-coaching">
                <Button className="w-full bg-transparent" variant="outline">
                  Start Coaching
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Recent Interviews */}
        <div className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">Recent Practice Sessions</h2>
          <div className="space-y-4">
            {recentInterviews.map((interview) => (
              <Card key={interview.sessionId}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{interview.jobTitle}</CardTitle>
                      <CardDescription>
                        {new Date(interview.date).toLocaleDateString()} • {interview.duration} minutes
                      </CardDescription>
                    </div>
                    <Badge variant="secondary" className="shrink-0">
                      <Award className="mr-1 h-3 w-3" />
                      {interview.overallScore}/5
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Overall Performance</span>
                      <span className="font-medium">{((interview.overallScore || 0) / 5) * 100}%</span>
                    </div>
                    <Progress value={((interview.overallScore || 0) / 5) * 100} className="h-2" />
                  </div>

                  {interview.strengthsIdentified && interview.strengthsIdentified.length > 0 && (
                    <div>
                      <p className="mb-2 text-sm font-medium">Strengths Identified</p>
                      <div className="flex flex-wrap gap-2">
                        {interview.strengthsIdentified.map((strength) => (
                          <Badge
                            key={strength}
                            variant="outline"
                            className="border-success/30 bg-success/5 text-success"
                          >
                            {strength}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {interview.areasToImprove && interview.areasToImprove.length > 0 && (
                    <div>
                      <p className="mb-2 text-sm font-medium">Areas to Improve</p>
                      <div className="flex flex-wrap gap-2">
                        {interview.areasToImprove.map((area) => (
                          <Badge key={area} variant="outline" className="border-warning/30 bg-warning/5 text-warning">
                            {area}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <Link href={`/interview-prep/${interview.sessionId}`}>
                    <Button variant="outline" className="w-full bg-transparent">
                      View Full Feedback
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Resources */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Interview Resources
            </CardTitle>
            <CardDescription>Helpful guides and tips to ace your interviews</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <Button variant="outline" className="h-auto flex-col items-start gap-2 p-4 bg-transparent">
                <span className="font-semibold">STAR Method Guide</span>
                <span className="text-xs text-muted-foreground">Structure your behavioral answers effectively</span>
              </Button>
              <Button variant="outline" className="h-auto flex-col items-start gap-2 p-4 bg-transparent">
                <span className="font-semibold">Common Questions</span>
                <span className="text-xs text-muted-foreground">Practice the most frequently asked questions</span>
              </Button>
              <Button variant="outline" className="h-auto flex-col items-start gap-2 p-4 bg-transparent">
                <span className="font-semibold">Body Language Tips</span>
                <span className="text-xs text-muted-foreground">Make a great first impression</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
