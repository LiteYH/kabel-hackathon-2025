import { Navigation } from "@/components/navigation"
import { JobRecommendationCard } from "@/components/job-recommendation-card"
import { mockRecommendations, mockUser } from "@/lib/mock-data"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Target, TrendingUp, AlertCircle } from "lucide-react"

export default function RecommendationsPage() {
  const topMatches = mockRecommendations.filter((job) => job.matchPercentage >= 90)
  const goodMatches = mockRecommendations.filter((job) => job.matchPercentage >= 80 && job.matchPercentage < 90)
  const potentialMatches = mockRecommendations.filter((job) => job.matchPercentage < 80)

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-balance">Job Recommendations</h1>
          <p className="mt-2 text-muted-foreground text-pretty">
            Discover roles that match your skills with transparent explanations of why each job is a good fit.
          </p>
        </div>

        {/* Profile Summary */}
        <Card className="mb-8 border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Your Profile Snapshot
            </CardTitle>
            <CardDescription>Based on your skills and experience</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">Top Skills</p>
                <div className="flex flex-wrap gap-2">
                  {mockUser.skills
                    .sort((a, b) => b.level - a.level)
                    .slice(0, 4)
                    .map((skill) => (
                      <Badge key={skill.name} variant="secondary">
                        {skill.name} ({skill.level}/5)
                      </Badge>
                    ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">Experience</p>
                <p className="text-lg font-semibold">{Math.max(...mockUser.skills.map((s) => s.yearsExp))} years</p>
                <p className="text-sm text-muted-foreground">in software development</p>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">Target Roles</p>
                <div className="flex flex-wrap gap-2">
                  {mockUser.targetRoles.map((role) => (
                    <Badge key={role} variant="outline">
                      {role.replace("-", " ")}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recommendations Tabs */}
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all" className="gap-2">
              All
              <Badge variant="secondary" className="ml-1">
                {mockRecommendations.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="top" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              Top Matches
              <Badge variant="secondary" className="ml-1">
                {topMatches.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="good" className="gap-2">
              Good Matches
              <Badge variant="secondary" className="ml-1">
                {goodMatches.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="potential" className="gap-2">
              <AlertCircle className="h-4 w-4" />
              Potential
              <Badge variant="secondary" className="ml-1">
                {potentialMatches.length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            <div className="space-y-6">
              {mockRecommendations.map((job) => (
                <JobRecommendationCard key={job.jobId} job={job} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="top" className="mt-6">
            {topMatches.length > 0 ? (
              <div className="space-y-6">
                {topMatches.map((job) => (
                  <JobRecommendationCard key={job.jobId} job={job} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Target className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-center text-muted-foreground">
                    No top matches found yet. Keep building your skills!
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="good" className="mt-6">
            {goodMatches.length > 0 ? (
              <div className="space-y-6">
                {goodMatches.map((job) => (
                  <JobRecommendationCard key={job.jobId} job={job} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Target className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-center text-muted-foreground">No good matches in this range.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="potential" className="mt-6">
            {potentialMatches.length > 0 ? (
              <div className="space-y-6">
                {potentialMatches.map((job) => (
                  <JobRecommendationCard key={job.jobId} job={job} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Target className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-center text-muted-foreground">No potential matches found.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
