"use client"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import type { JobRecommendation } from "@/lib/mock-data"
import { 
  Mic, MicOff, Send, CheckCircle2, AlertCircle, Lightbulb, 
  ArrowRight, Home, RotateCcw, Trophy, TrendingUp, Clock, 
  Volume2, VolumeX 
} from "lucide-react"
import { useRouter } from "next/navigation"

interface InterviewSimulatorProps {
  job: JobRecommendation
  onExit: () => void
}

interface MockInterviewQuestion {
  id: string
  text: string
  type: string
  user_answer?: string
  answered: boolean
  attempt_number: number
}

interface MockInterviewSession {
  session_id: string
  job_title: string
  company: string
  questions: MockInterviewQuestion[]
  started_at: string
  total_questions: number
}

interface MockInterviewReport {
  session_info: {
    session_id: string
    job_title: string
    company: string
    started_at: string
    completed_at: string
    total_time_minutes: number
  }
  overall_performance: {
    overall_score: number
    question_scores: number[]
    feedback_summary: string
    strengths: string[]
    improvement_areas: string[]
  }
  question_details: Array<{
    question_number: number
    question_text: string
    question_type: string
    user_answer: string
    score: number
    feedback: {
      technical_accuracy: number
      structure_clarity: number
      completeness: number
      communication: number
      strengths: string[]
      improvement_priorities: string[]
      overall_assessment: string
      recommended_next_steps: string[]
    }
  }>
}

const BASE_URL = 'http://localhost:8000/api/v1/interview-prep/mock-interview'

export function NewInterviewSimulator({ job, onExit }: InterviewSimulatorProps) {
  const router = useRouter()
  const [session, setSession] = useState<MockInterviewSession | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [currentAnswer, setCurrentAnswer] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [isAudioToTextActive, setIsAudioToTextActive] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [report, setReport] = useState<MockInterviewReport | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null)

  // Initialize mock interview session
  useEffect(() => {
    initializeMockInterview()
  }, [])

  const initializeMockInterview = async () => {
    try {
      setLoading(true)
      setError(null)
      
      console.log("🚀 Initializing mock interview for:", job.title)
      
      const response = await fetch(`${BASE_URL}/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          job_title: job.title,
          company: job.company
        }),
      })
      
      if (!response.ok) {
        throw new Error(`Failed to create mock interview: ${response.statusText}`)
      }
      
      const sessionData = await response.json()
      setSession(sessionData)
      setSessionStartTime(new Date())
      
      console.log("✅ Mock interview session created:", sessionData.session_id)
      
    } catch (err) {
      console.error("❌ Error initializing mock interview:", err)
      setError(err instanceof Error ? err.message : 'Failed to initialize mock interview')
    } finally {
      setLoading(false)
    }
  }

  const currentQuestion = session?.questions[currentQuestionIndex]
  const progress = session ? ((currentQuestionIndex + 1) / session.total_questions) * 100 : 0

  const handleSubmitAnswer = async () => {
    if (!currentAnswer.trim() || !session) return

    try {
      setLoading(true)
      
      console.log(`📝 Submitting answer for question ${currentQuestionIndex + 1}`)
      
      const response = await fetch(`${BASE_URL}/submit-answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          session_id: session.session_id,
          question_index: currentQuestionIndex,
          answer: currentAnswer,
          time_taken_seconds: 120 // Default time for now
        }),
      })
      
      if (!response.ok) {
        throw new Error(`Failed to submit answer: ${response.statusText}`)
      }
      
      const result = await response.json()
      console.log("✅ Answer submitted successfully")
      
      // Update session with delivered answer
      const updatedQuestions = [...session.questions]
      updatedQuestions[currentQuestionIndex] = {
        ...updatedQuestions[currentQuestionIndex],
        user_answer: currentAnswer,
        answered: true
      }
      
      setSession({
        ...session,
        questions: updatedQuestions
      })
      
      setCurrentAnswer("")

      // Move to next question or complete
      if (currentQuestionIndex < session.total_questions - 1) {
        setTimeout(() => {
          setCurrentQuestionIndex(currentQuestionIndex + 1)
        }, 1000)
      } else {
        // Complete the interview
        await completeMockInterview()
      }
      
    } catch (err) {
      console.error("❌ Error submitting answer:", err)
      setError(err instanceof Error ? err.message : 'Failed to submit answer')
    } finally {
      setLoading(false)
    }
  }

  const completeMockInterview = async () => {
    if (!session) return

    try {
      setLoading(true)
      console.log("🎯 Completing mock interview...")
      
      const response = await fetch(`${BASE_URL}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          session_id: session.session_id
        }),
      })
      
      if (!response.ok) {
        throw new Error(`Failed to complete interview: ${response.statusText}`)
      }
      
      const completionResult = await response.json()
      console.log("✅ Mock interview completed:", completionResult)
      
      // Get detailed report
      const reportResponse = await fetch(`${BASE_URL}/session/${session.session_id}/report`)
      if (reportResponse.ok) {
        const reportData = await reportResponse.json()
        setReport(reportData)
        console.log("📊 Interview report loaded:", reportData)
      }
      
      setIsComplete(true)
      
    } catch (err) {
      console.error("❌ Error completing mock interview:", err)
      setError(err instanceof Error ? err.message : 'Failed to complete interview')
    } finally {
      setLoading(false)
    }
  }

  const handleRetryQuestion = () => {
    setCurrentAnswer("")
    // Allow retry by not marking as answered
  }

  const handleAudioToText = async () => {
    if (isAudioToTextActive) {
      // Stop audio-to-text
      setIsAudioToTextActive(false)
      return
    }

    // Start fake audio-to-text
    setIsAudioToTextActive(true)
    
    // Simulate listening for 3 seconds
    setTimeout(() => {
      // Generate a fake transcribed response based on the question
      const fakeResponses = [
        "This is a great question. Let me think about my experience with this topic. I have worked on several projects where I had to demonstrate this skill. For example, in my previous role, I was responsible for implementing a solution that required deep understanding of this concept. I approached it by first analyzing the requirements, then breaking down the problem into smaller components, and finally implementing a robust solution that met all the criteria. The key was to maintain clear communication with stakeholders throughout the process and ensure that the final deliverable exceeded expectations.",
        "I appreciate you asking about this. Based on my experience, I believe this is a critical aspect of the role. Let me share a specific example from my background. I was working on a project where I needed to demonstrate this competency. My approach was systematic - I started by gathering requirements, then created a detailed plan, and executed it with regular check-ins. The outcome was successful and I learned valuable lessons about collaboration and technical implementation that I still apply today.",
        "This is an important question that touches on several key areas. In my experience, I've found that the most effective approach is to combine technical expertise with strong communication skills. For instance, when I was faced with a similar challenge, I took the time to understand the context fully, consulted with relevant stakeholders, and then developed a comprehensive solution. The process taught me the importance of adaptability and continuous learning in this field."
      ]
      
      const randomResponse = fakeResponses[Math.floor(Math.random() * fakeResponses.length)]
      setCurrentAnswer(randomResponse)
      setIsAudioToTextActive(false)
    }, 3000)
  }

  const getScoreColor = (score: number): string => {
    if (score >= 4) return "text-green-600"
    if (score >= 3) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreBadgeColor = (score: number): string => {
    if (score >= 4) return "bg-green-100 text-green-800 border-green-200"
    if (score >= 3) return "bg-yellow-100 text-yellow-800 border-yellow-200"
    return "bg-red-100 text-red-800 border-red-200"
  }

  if (loading && !session) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <h2 className="text-xl font-semibold">Initializing Mock Interview...</h2>
              <p className="text-muted-foreground mt-2">Setting up your interview session</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="text-red-600">Error</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">{error}</p>
              <div className="flex gap-2">
                <Button onClick={initializeMockInterview} variant="outline">
                  Try Again
                </Button>
                <Button onClick={onExit}>
                  Back to Interview Prep
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (isComplete && report) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="text-center">
              <h1 className="text-3xl font-bold mb-2">🎉 Interview Complete!</h1>
              <p className="text-muted-foreground">
                Great job completing your mock interview for {report.session_info.job_title}
              </p>
            </div>

            {/* Overall Performance */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-6 w-6 text-primary" />
                  Overall Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className={`text-4xl font-bold mb-2 ${getScoreColor(report.overall_performance.overall_score)}`}>
                      {report.overall_performance.overall_score.toFixed(1)}/5
                    </div>
                    <p className="text-sm text-muted-foreground">Overall Score</p>
                  </div>
                  <div className="text-center">
                    <div className="text-4xl font-bold mb-2 text-primary">
                      {report.session_info.total_time_minutes}m
                    </div>
                    <p className="text-sm text-muted-foreground">Total Time</p>
                  </div>
                  <div className="text-center">
                    <div className="text-4xl font-bold mb-2 text-primary">
                      {report.question_details.length}
                    </div>
                    <p className="text-sm text-muted-foreground">Questions</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Feedback Summary */}
            <Card>
              <CardHeader>
                <CardTitle>AI Feedback Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">{report.overall_performance.feedback_summary}</p>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      Strengths
                    </h4>
                    <ul className="space-y-2">
                      {report.overall_performance.strengths.map((strength, index) => (
                        <li key={index} className="flex gap-2 text-sm">
                          <span className="text-green-600">•</span>
                          <span>{strength}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-blue-600" />
                      Areas for Improvement
                    </h4>
                    <ul className="space-y-2">
                      {report.overall_performance.improvement_areas.map((area, index) => (
                        <li key={index} className="flex gap-2 text-sm">
                          <span className="text-blue-600">•</span>
                          <span>{area}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Question-by-Question Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Question-by-Question Analysis</CardTitle>
                <CardDescription>
                  Detailed feedback for each question with AI-generated insights
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {report.question_details.map((question, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline">Question {question.question_number}</Badge>
                          <Badge variant="secondary">{question.question_type}</Badge>
                        </div>
                        <h4 className="font-semibold mb-2">{question.question_text}</h4>
                        <p className="text-sm text-muted-foreground mb-3">
                          <strong>Your Answer:</strong> {question.user_answer}
                        </p>
                      </div>
                      <Badge className={getScoreBadgeColor(question.score)}>
                        {question.score}/5
                      </Badge>
                    </div>
                    
                    <div className="grid md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className={`text-lg font-semibold ${getScoreColor(question.feedback.technical_accuracy)}`}>
                          {question.feedback.technical_accuracy}/5
                        </div>
                        <p className="text-xs text-muted-foreground">Technical</p>
                      </div>
                      <div className="text-center">
                        <div className={`text-lg font-semibold ${getScoreColor(question.feedback.structure_clarity)}`}>
                          {question.feedback.structure_clarity}/5
                        </div>
                        <p className="text-xs text-muted-foreground">Structure</p>
                      </div>
                      <div className="text-center">
                        <div className={`text-lg font-semibold ${getScoreColor(question.feedback.completeness)}`}>
                          {question.feedback.completeness}/5
                        </div>
                        <p className="text-xs text-muted-foreground">Completeness</p>
                      </div>
                      <div className="text-center">
                        <div className={`text-lg font-semibold ${getScoreColor(question.feedback.communication)}`}>
                          {question.feedback.communication}/5
                        </div>
                        <p className="text-xs text-muted-foreground">Communication</p>
                      </div>
                    </div>
                    
                    <div className="text-sm text-muted-foreground">
                      <strong>Assessment:</strong> {question.feedback.overall_assessment}
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h5 className="font-medium text-green-700 mb-2">Strengths:</h5>
                        <ul className="text-sm space-y-1">
                          {question.feedback.strengths.map((strength, i) => (
                            <li key={i} className="flex gap-2">
                              <span className="text-green-600">•</span>
                              <span>{strength}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-medium text-blue-700 mb-2">Improvements:</h5>
                        <ul className="text-sm space-y-1">
                          {question.feedback.improvement_priorities.map((priority, i) => (
                            <li key={i} className="flex gap-2">
                              <span className="text-blue-600">•</span>
                              <span>{priority}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-center gap-4">
              <Button onClick={onExit} size="lg">
                Back to Interview Prep
              </Button>
              <Button onClick={initializeMockInterview} variant="outline" size="lg">
                Practice Another Interview
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!session || !currentQuestion) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <h2 className="text-xl font-semibold">Loading...</h2>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-2">Mock Interview</h1>
            <p className="text-muted-foreground">
              {job.title} at {job.company}
            </p>
          </div>

          {/* Progress */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">
                  Question {currentQuestionIndex + 1} of {session.total_questions}
                </span>
                <span className="text-sm text-muted-foreground">
                  {Math.round(progress)}% Complete
                </span>
              </div>
              <Progress value={progress} className="h-2" />
            </CardContent>
          </Card>

          {/* Question */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary">{currentQuestion.type}</Badge>
                <Badge variant="default" className="bg-primary">
                  Question {currentQuestionIndex + 1}
                </Badge>
              </div>
              <CardTitle className="text-xl">{currentQuestion.text}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium">Your Answer</label>
                  <Button
                    onClick={handleAudioToText}
                    variant={isAudioToTextActive ? "default" : "outline"}
                    size="sm"
                    className="gap-2"
                    disabled={loading}
                  >
                    {isAudioToTextActive ? (
                      <>
                        <VolumeX className="h-4 w-4" />
                        Listening...
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4" />
                        Audio to Text
                      </>
                    )}
                  </Button>
                </div>
                <Textarea
                  placeholder="Type your answer here or use audio-to-text..."
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  className="min-h-[200px] resize-none"
                  disabled={loading}
                />
                {isAudioToTextActive && (
                  <div className="mt-2 flex items-center gap-2 text-sm text-blue-600">
                    <div className="animate-pulse rounded-full h-2 w-2 bg-blue-600"></div>
                    <span>Listening for speech... Speak now!</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  {currentAnswer.length} characters • {currentAnswer.split(/\s+/).filter(word => word.length > 0).length} words
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    onClick={handleSubmitAnswer}
                    disabled={!currentAnswer.trim() || loading}
                    className="gap-2"
                  >
                    {loading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    Submit Answer
                  </Button>
                  
                  {currentAnswer.trim() && (
                    <Button onClick={handleRetryQuestion} variant="outline" className="gap-2">
                      <RotateCcw className="h-4 w-4" />
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex justify-between">
            <Button onClick={onExit} variant="outline">
              Exit Interview
            </Button>
            
            <div className="text-sm text-muted-foreground">
              {sessionStartTime && (
                <span>
                  Started: {sessionStartTime.toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

