import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { SkillsChart } from "@/components/skills-chart"
import { ProgressChart } from "@/components/progress-chart"
import { ActivityFeed } from "@/components/activity-feed"
import { mockRecommendations, mockUser, mockInterviews } from "@/lib/mock-data"
import { Target, Briefcase, Video, TrendingUp, ArrowRight, CheckCircle2, Calendar } from "lucide-react"
import Link from "next/link"

export default function DashboardPage() {
  const topMatches = mockRecommendations.slice(0, 3)
  const pitchStreak = 5
  const upcomingInterviews = 2
  const avgInterviewScore = mockInterviews.reduce((acc, i) => acc + (i.overallScore || 0), 0) / mockInterviews.length
  const confidenceScore = 78
  const weeklyProgress = 12

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-balance">Welcome back, {mockUser.name}!</h1>
          <p className="mt-2 text-muted-foreground text-pretty">
            Here's your career progress overview. Keep building your confidence!
          </p>
        </div>

        {/* Quick Stats */}
        <div className="mb-8 grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Top Match</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{topMatches[0].matchPercentage}%</div>
              <p className="text-xs text-muted-foreground">{topMatches[0].title}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Interview Score</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgInterviewScore.toFixed(1)}/5</div>
              <p className="text-xs text-success">+0.5 from last week</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pitch Streak</CardTitle>
              <Video className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pitchStreak} days</div>
              <p className="text-xs text-muted-foreground">Keep it going!</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Confidence Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{confidenceScore}</div>
              <p className="text-xs text-success">+{weeklyProgress}% from last week</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            {/* Progress Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Your Progress</CardTitle>
                <CardDescription>Track your improvement over the past 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <ProgressChart />
              </CardContent>
            </Card>

            {/* Skills Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Skills Analysis</CardTitle>
                <CardDescription>Your current skill levels and target proficiency</CardDescription>
              </CardHeader>
              <CardContent>
                <SkillsChart />
              </CardContent>
            </Card>

            {/* Top Recommendations */}
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold">Top Recommendations</h2>
                <Link href="/recommendations">
                  <Button variant="ghost" className="gap-2">
                    View All
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {topMatches.slice(0, 2).map((job) => (
                  <Card key={job.jobId} className="flex flex-col">
                    <CardHeader>
                      <div className="mb-2 flex items-start justify-between">
                        <Badge variant="secondary" className="bg-success/10 text-success">
                          {job.matchPercentage}% Match
                        </Badge>
                      </div>
                      <CardTitle className="text-lg">{job.title}</CardTitle>
                      <CardDescription>
                        {job.company} • {job.location}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <div className="mb-4">
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Match Score</span>
                          <span className="font-medium">{job.matchPercentage}%</span>
                        </div>
                        <Progress value={job.matchPercentage} className="h-2" />
                      </div>

                      <div className="mb-4">
                        <p className="mb-2 text-sm font-medium">Matching Skills</p>
                        <div className="flex flex-wrap gap-2">
                          {job.matchingSkills.slice(0, 3).map((skill) => (
                            <Badge key={skill} variant="outline" className="text-xs">
                              <CheckCircle2 className="mr-1 h-3 w-3 text-success" />
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <Link href={`/recommendations/${job.jobId}`}>
                        <Button className="w-full bg-transparent" variant="outline">
                          View Details
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Weekly Goals */}
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  Weekly Goals
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span>Complete 3 mock interviews</span>
                    <span className="font-medium">1/3</span>
                  </div>
                  <Progress value={33} className="h-2" />
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span>Record elevator pitch</span>
                    <span className="font-medium">1/1</span>
                  </div>
                  <Progress value={100} className="h-2" />
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span>Practice breathing exercises</span>
                    <span className="font-medium">3/5</span>
                  </div>
                  <Progress value={60} className="h-2" />
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span>Connect with a mentor</span>
                    <span className="font-medium">0/1</span>
                  </div>
                  <Progress value={0} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Activity Feed */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Your latest actions</CardDescription>
              </CardHeader>
              <CardContent>
                <ActivityFeed />
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="border-accent/20 bg-accent/5">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link href="/interview-prep/new">
                  <Button variant="outline" className="w-full justify-start gap-2 bg-transparent">
                    <Briefcase className="h-4 w-4" />
                    Start Mock Interview
                  </Button>
                </Link>
                <Link href="/showcase/record">
                  <Button variant="outline" className="w-full justify-start gap-2 bg-transparent">
                    <Video className="h-4 w-4" />
                    Record Pitch
                  </Button>
                </Link>
                <Link href="/recommendations">
                  <Button variant="outline" className="w-full justify-start gap-2 bg-transparent">
                    <Target className="h-4 w-4" />
                    Browse Jobs
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
