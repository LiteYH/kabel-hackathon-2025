"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, Sparkles, Briefcase, CheckCircle2, TrendingUp } from "lucide-react"
import { Navigation } from "@/components/navigation"
import ReactMarkdown from "react-markdown"

export default function RoleMatchPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [analysis, setAnalysis] = useState<string>("")
  const [error, setError] = useState<string>("")

  const fetchRoleMatch = async () => {
    setIsLoading(true)
    setError("")
    setAnalysis("")

    try {
      const response = await fetch("http://localhost:8000/api/v1/transparency/role-match")
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Failed to fetch role match")
      }

      const data = await response.json()
      setAnalysis(data.analysis)
      
      // Save to local storage
      const savedAnalyses = JSON.parse(localStorage.getItem("roleAnalyses") || "[]")
      savedAnalyses.push({
        timestamp: new Date().toISOString(),
        analysis: data.analysis,
      })
      localStorage.setItem("roleAnalyses", JSON.stringify(savedAnalyses))
    } catch (err: any) {
      setError(err.message || "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  // Auto-fetch on mount
  useEffect(() => {
    fetchRoleMatch()
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto py-8 px-4 max-w-5xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Role Matching Analysis</h1>
          <p className="text-muted-foreground">
            AI-powered analysis of how your skills match available job roles
          </p>
        </div>

      <div className="grid gap-6">
        {/* Candidate Info Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5" />
              Your Profile
            </CardTitle>
            <CardDescription>Current skills being analyzed</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium mb-2">Name</p>
                <p className="text-2xl font-bold">Jane Doe</p>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Skills</p>
                <div className="flex gap-2 flex-wrap">
                  <Badge variant="secondary" className="text-sm">Python</Badge>
                  <Badge variant="secondary" className="text-sm">SQL</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Analysis Result Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-500" />
                  AI Analysis
                </CardTitle>
                <CardDescription>Personalized role recommendations</CardDescription>
              </div>
              <Button
                onClick={fetchRoleMatch}
                disabled={isLoading}
                variant="outline"
                size="sm"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  "Refresh Analysis"
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
                <p className="text-sm text-muted-foreground">
                  Analyzing your skills and matching with available roles...
                </p>
              </div>
            ) : error ? (
              <div className="p-4 bg-destructive/10 border border-destructive rounded-md">
                <p className="text-sm text-destructive">{error}</p>
              </div>
            ) : analysis ? (
              <div className="space-y-4">
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-500 mt-1 flex-shrink-0" />
                    <div className="flex-1">
                      <h3 className="font-semibold mb-2">Analysis Complete</h3>
                      <div className="prose prose-sm dark:prose-invert max-w-none prose-headings:text-foreground prose-p:text-muted-foreground prose-strong:text-foreground prose-ul:text-muted-foreground prose-ol:text-muted-foreground">
                        <ReactMarkdown>{analysis}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Next Steps
                  </h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span>Review the recommended roles and their requirements</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span>Identify skill gaps you may need to fill</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span>Consider getting certifications for recommended fields</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span>Explore interview preparation for matched roles</span>
                    </li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Sparkles className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  Click &quot;Refresh Analysis&quot; to get your role matching results
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Available Roles Card */}
        <Card>
          <CardHeader>
            <CardTitle>Available Roles</CardTitle>
            <CardDescription>Current open positions being considered</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <RoleCard
                title="Data Scientist"
                skills={["Python", "SQL", "Statistics"]}
                matchScore={2}
              />
              <RoleCard
                title="ML Engineer"
                skills={["Python", "Docker", "AWS"]}
                matchScore={1}
              />
            </div>
          </CardContent>
        </Card>

        {/* History Card */}
        <Card>
          <CardHeader>
            <CardTitle>Analysis History</CardTitle>
            <CardDescription>Previous role matching analyses (stored locally)</CardDescription>
          </CardHeader>
          <CardContent>
            <AnalysisHistory />
          </CardContent>
        </Card>
      </div>
      </div>
    </div>
  )
}

function RoleCard({ title, skills, matchScore }: { title: string; skills: string[]; matchScore: number }) {
  const matchPercentage = (matchScore / 3) * 100

  return (
    <div className="p-4 border rounded-lg hover:border-primary/50 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-semibold">{title}</h4>
          <p className="text-xs text-muted-foreground mt-1">
            {matchScore} of {skills.length} skills match
          </p>
        </div>
        <Badge variant={matchScore >= 2 ? "default" : "secondary"}>
          {Math.round(matchPercentage)}% Match
        </Badge>
      </div>
      <div className="flex gap-2 flex-wrap">
        {skills.map((skill) => (
          <Badge
            key={skill}
            variant="outline"
            className={
              skill.toLowerCase() === "python" || skill.toLowerCase() === "sql"
                ? "border-green-500 text-green-600"
                : ""
            }
          >
            {skill}
          </Badge>
        ))}
      </div>
    </div>
  )
}

function AnalysisHistory() {
  const [history, setHistory] = useState<any[]>([])

  useEffect(() => {
    const saved = localStorage.getItem("roleAnalyses")
    if (saved) {
      setHistory(JSON.parse(saved))
    }
  }, [])

  if (history.length === 0) {
    return <p className="text-sm text-muted-foreground">No analysis history yet</p>
  }

  return (
    <div className="space-y-2">
      {history.slice(-5).reverse().map((item, idx) => (
        <div key={idx} className="p-3 border rounded-md text-sm">
          <div className="flex justify-between items-start mb-2">
            <span className="font-medium">Analysis #{history.length - idx}</span>
            <span className="text-xs text-muted-foreground">
              {new Date(item.timestamp).toLocaleString()}
            </span>
          </div>
          <p className="text-xs text-muted-foreground line-clamp-2">
            {item.analysis.substring(0, 100)}...
          </p>
        </div>
      ))}
    </div>
  )
}
