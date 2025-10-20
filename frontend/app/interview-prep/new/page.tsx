"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { NewInterviewSimulator } from "@/components/new-interview-simulator"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { mockRecommendations } from "@/lib/mock-data"
import { Briefcase, Clock, Target } from "lucide-react"

export default function NewInterviewPage() {
  const [selectedJob, setSelectedJob] = useState<string | null>(null)
  const [interviewStarted, setInterviewStarted] = useState(false)

  if (interviewStarted && selectedJob) {
    const job = mockRecommendations.find((j) => j.jobId === selectedJob)
    return <NewInterviewSimulator job={job!} onExit={() => setInterviewStarted(false)} />
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-balance">Start Mock Interview</h1>
          <p className="mt-2 text-muted-foreground text-pretty">
            Select a role to practice for. The interview will adapt to your responses and provide real-time feedback.
          </p>
        </div>

        {!selectedJob ? (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Choose a Role</h2>
            {mockRecommendations.map((job) => (
              <Card
                key={job.jobId}
                className="cursor-pointer transition-all hover:border-primary hover:shadow-md"
                onClick={() => setSelectedJob(job.jobId)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{job.title}</CardTitle>
                      <CardDescription>
                        {job.company} • {job.location}
                      </CardDescription>
                    </div>
                    <Badge variant="secondary" className="shrink-0 bg-success/10 text-success">
                      {job.matchPercentage}% Match
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {job.matchingSkills.slice(0, 4).map((skill) => (
                      <Badge key={skill} variant="outline">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle>Interview Setup</CardTitle>
              <CardDescription>
                {mockRecommendations.find((j) => j.jobId === selectedJob)?.title} at{" "}
                {mockRecommendations.find((j) => j.jobId === selectedJob)?.company}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex items-center gap-3">
                  <Briefcase className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Interview Type</p>
                    <p className="text-sm text-muted-foreground">Technical + Behavioral</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Duration</p>
                    <p className="text-sm text-muted-foreground">30-45 minutes</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Target className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Questions</p>
                    <p className="text-sm text-muted-foreground">5-7 adaptive</p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-accent/20 bg-accent/5 p-4">
                <h3 className="mb-2 font-semibold">What to Expect</h3>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• Questions will adapt based on your responses</li>
                  <li>• You'll receive real-time feedback after each answer</li>
                  <li>• Focus on the STAR method for behavioral questions</li>
                  <li>• Take your time and think through your answers</li>
                </ul>
              </div>

              <div className="flex gap-3">
                <Button onClick={() => setInterviewStarted(true)} className="flex-1">
                  Start Interview
                </Button>
                <Button variant="outline" onClick={() => setSelectedJob(null)} className="bg-transparent">
                  Change Role
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
