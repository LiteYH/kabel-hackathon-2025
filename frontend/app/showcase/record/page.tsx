"use client"

import { useState, useRef } from "react"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { Video, Mic, Square, Play, RotateCcw, Send, Clock, Lightbulb, CheckCircle2, AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"

export default function RecordPitchPage() {
  const router = useRouter()
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [hasRecording, setHasRecording] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState<{
    confidenceScore: number
    strengths: string[]
    improvements: string[]
    detailedFeedback: string
  } | null>(null)

  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const startRecording = () => {
    setIsRecording(true)
    setRecordingTime(0)
    timerRef.current = setInterval(() => {
      setRecordingTime((prev) => prev + 1)
    }, 1000)
  }

  const stopRecording = () => {
    setIsRecording(false)
    setHasRecording(true)
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }
  }

  const resetRecording = () => {
    setHasRecording(false)
    setRecordingTime(0)
    setTranscript("")
    setAnalysis(null)
  }

  const analyzePitch = () => {
    setIsAnalyzing(true)

    // Simulate AI analysis
    setTimeout(() => {
      const wordCount = transcript.split(" ").length
      const hasMetrics = /\d+/.test(transcript) || transcript.includes("%")
      const hasPassion = transcript.toLowerCase().includes("passion") || transcript.toLowerCase().includes("love")
      const mentionsTeam = transcript.toLowerCase().includes("team") || transcript.toLowerCase().includes("collaborate")

      let score = 60
      const strengths: string[] = []
      const improvements: string[] = []

      if (wordCount >= 100 && wordCount <= 150) {
        score += 10
        strengths.push("Optimal length")
      } else if (wordCount < 100) {
        improvements.push("Add more detail about your experience and achievements")
      } else {
        improvements.push("Try to be more concise - aim for 60-90 seconds")
      }

      if (hasMetrics) {
        score += 10
        strengths.push("Included quantifiable results")
      } else {
        improvements.push("Add specific metrics or outcomes to strengthen your pitch")
      }

      if (hasPassion) {
        score += 10
        strengths.push("Demonstrated passion and enthusiasm")
      } else {
        improvements.push("Show more enthusiasm about your work and goals")
      }

      if (mentionsTeam) {
        score += 10
        strengths.push("Highlighted collaboration skills")
      }

      if (transcript.toLowerCase().includes("problem") || transcript.toLowerCase().includes("solution")) {
        score += 5
        strengths.push("Problem-solving mindset")
      }

      setAnalysis({
        confidenceScore: Math.min(95, score),
        strengths: strengths.length > 0 ? strengths : ["Clear communication"],
        improvements: improvements.length > 0 ? improvements : ["Keep up the great work!"],
        detailedFeedback:
          "Your pitch shows promise! Focus on telling a compelling story about your journey, highlighting specific achievements with metrics, and expressing genuine enthusiasm for your field. Practice maintaining eye contact and speaking at a steady pace.",
      })
      setIsAnalyzing(false)
    }, 2000)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-balance">Record Your Pitch</h1>
          <p className="mt-2 text-muted-foreground text-pretty">
            Create a compelling 60-90 second elevator pitch. We'll analyze your delivery and provide feedback.
          </p>
        </div>

        {/* Recording Interface */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Video Recording</CardTitle>
            <CardDescription>
              {!hasRecording
                ? "Click start to begin recording your pitch"
                : "Recording complete! Review and analyze your pitch below"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Video Preview */}
            <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
              <div className="flex h-full flex-col items-center justify-center gap-4">
                {isRecording ? (
                  <>
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/20 animate-pulse">
                      <div className="h-8 w-8 rounded-full bg-destructive" />
                    </div>
                    <div className="flex items-center gap-2 text-2xl font-bold">
                      <Clock className="h-6 w-6" />
                      {formatTime(recordingTime)}
                    </div>
                  </>
                ) : hasRecording ? (
                  <Button size="lg" className="gap-2">
                    <Play className="h-5 w-5" />
                    Play Recording
                  </Button>
                ) : (
                  <Video className="h-16 w-16 text-muted-foreground" />
                )}
              </div>
            </div>

            {/* Recording Controls */}
            <div className="flex justify-center gap-3">
              {!isRecording && !hasRecording && (
                <Button size="lg" onClick={startRecording} className="gap-2">
                  <Mic className="h-5 w-5" />
                  Start Recording
                </Button>
              )}

              {isRecording && (
                <Button size="lg" variant="destructive" onClick={stopRecording} className="gap-2">
                  <Square className="h-5 w-5" />
                  Stop Recording
                </Button>
              )}

              {hasRecording && !isRecording && (
                <>
                  <Button variant="outline" onClick={resetRecording} className="gap-2 bg-transparent">
                    <RotateCcw className="h-4 w-4" />
                    Record Again
                  </Button>
                </>
              )}
            </div>

            {/* Recording Tips */}
            {!hasRecording && (
              <Card className="border-accent/20 bg-accent/5">
                <CardContent className="p-4">
                  <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
                    <Lightbulb className="h-4 w-4 text-accent" />
                    Tips for a Great Pitch
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Keep it between 60-90 seconds</li>
                    <li>• Start with who you are and what you do</li>
                    <li>• Highlight 2-3 key achievements with metrics</li>
                    <li>• Show enthusiasm and passion for your work</li>
                    <li>• End with what you're looking for</li>
                  </ul>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>

        {/* Transcript & Analysis */}
        {hasRecording && (
          <Card>
            <CardHeader>
              <CardTitle>Transcript & Analysis</CardTitle>
              <CardDescription>Review what you said and get AI-powered feedback</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-medium">Transcript</label>
                <Textarea
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder="Your pitch transcript will appear here... (or type it manually)"
                  className="min-h-[150px]"
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  Word count: {transcript.split(" ").filter((w) => w).length} • Estimated time:{" "}
                  {Math.round(transcript.split(" ").filter((w) => w).length / 2.5)} seconds
                </p>
              </div>

              {!analysis && (
                <Button onClick={analyzePitch} disabled={!transcript.trim() || isAnalyzing} className="w-full gap-2">
                  {isAnalyzing ? (
                    <>Analyzing...</>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Analyze Pitch
                    </>
                  )}
                </Button>
              )}

              {analysis && (
                <div className="space-y-6">
                  {/* Confidence Score */}
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-medium">Confidence Score</span>
                      <span className="text-2xl font-bold text-success">{analysis.confidenceScore}%</span>
                    </div>
                    <Progress value={analysis.confidenceScore} className="h-3" />
                  </div>

                  {/* Strengths */}
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                      <CheckCircle2 className="h-5 w-5 text-success" />
                      Strengths
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {analysis.strengths.map((strength, i) => (
                        <Badge key={i} variant="outline" className="border-success/30 bg-success/5 text-success">
                          {strength}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Improvements */}
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                      <AlertCircle className="h-5 w-5 text-warning" />
                      Areas to Improve
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {analysis.improvements.map((improvement, i) => (
                        <Badge key={i} variant="outline" className="border-warning/30 bg-warning/5 text-warning">
                          {improvement}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Detailed Feedback */}
                  <Card className="border-primary/20 bg-primary/5">
                    <CardContent className="p-4">
                      <h4 className="mb-2 font-semibold">Detailed Feedback</h4>
                      <p className="text-sm text-muted-foreground">{analysis.detailedFeedback}</p>
                    </CardContent>
                  </Card>

                  <div className="flex gap-3">
                    <Button onClick={() => router.push("/showcase")} className="flex-1">
                      Save & Continue
                    </Button>
                    <Button variant="outline" onClick={resetRecording} className="bg-transparent">
                      Record New Pitch
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
