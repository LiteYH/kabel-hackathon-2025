"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, Award, Clock, Target, TrendingUp, BookOpen } from "lucide-react"

interface SessionDetail {
  session_id: string
  question_prompt: string
  question_category: string
  difficulty: string
  user_answer: string
  final_score: number
  best_score: number
  attempts_count: number
  duration_minutes: number
  started_at: string
  completed_at: string
  status: string
  ai_feedback_summary: string
  key_improvements: string[]
  improvement: number
  
  // Detailed feedback if available
  feedback?: {
    overall_score: number
    technical_accuracy: number
    structure_clarity: number
    completeness: number
    communication: number
    overall_assessment: string
    strengths: string[]
    improvement_priorities: string[]
    recommended_next_steps: string[]
  }
}

export default function SessionDetailPage() {
  const params = useParams()
  const router = useRouter()
  const sessionId = params.sessionId as string
  
  const [session, setSession] = useState<SessionDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (sessionId) {
      fetchSessionDetail()
    }
  }, [sessionId])

  const fetchSessionDetail = async () => {
    try {
      setLoading(true)
      
      // Try mock interview report first
      const mockResponse = await fetch(`http://localhost:8000/api/v1/interview-prep/mock-interview/session/${sessionId}/report`)
      if (mockResponse.ok) {
        const mockData = await mockResponse.json()
        setSession(transformMockSessionData(mockData))
        return
      }
      
      // Fallback to regular practice session (if that API exists)
      const response = await fetch(`http://localhost:8000/api/v1/interview-prep/session/${sessionId}`)
      if (!response.ok) {
        throw new Error('Session not found')
      }
      
      const data = await response.json()
      setSession(data)
      
    } catch (err) {
      setError('Failed to load session details')
      console.error('Error fetching session:', err)
    } finally {
      setLoading(false)
    }
  }

  const transformMockSessionData = (mockData: any): SessionDetail => {
    // Calculate average scores from all questions
    const allQuestions = mockData.question_details || []
    const avgScore = allQuestions.length > 0 
      ? allQuestions.reduce((sum: number, q: any) => sum + (q.score || 0), 0) / allQuestions.length
      : 0

    return {
      session_id: mockData.session_info?.session_id || 'unknown',
      question_prompt: `Mock Interview - ${mockData.session_info?.job_title || 'General'}`,
      question_category: mockData.session_info?.job_title || 'General',
      difficulty: 'Mixed',
      user_answer: allQuestions.map((q: any) => `Q: ${q.question_text}\nA: ${q.user_answer}`).join('\n\n') || '',
      final_score: avgScore,
      best_score: avgScore,
      attempts_count: 1,
      duration_minutes: mockData.session_info?.total_time_minutes || 0,
      started_at: mockData.session_info?.started_at || new Date().toISOString(),
      completed_at: mockData.session_info?.completed_at || new Date().toISOString(),
      status: 'completed',
      ai_feedback_summary: mockData.overall_performance?.feedback_summary || 'AI feedback not available',
      key_improvements: mockData.overall_performance?.improvement_areas || [],
      improvement: 0,
      feedback: allQuestions.length > 0 && allQuestions[0].feedback ? {
        overall_score: avgScore,
        technical_accuracy: allQuestions[0].feedback.technical_accuracy || 0,
        structure_clarity: allQuestions[0].feedback.structure_clarity || 0,
        completeness: allQuestions[0].feedback.completeness || 0,
        communication: allQuestions[0].feedback.communication || 0,
        overall_assessment: allQuestions[0].feedback.overall_assessment || 'No assessment available',
        strengths: mockData.overall_performance?.strengths || [],
        improvement_priorities: mockData.overall_performance?.improvement_areas || [],
        recommended_next_steps: allQuestions[0].feedback.recommended_next_steps || []
      } : undefined
    }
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

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-48 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !session) {
    return (
      <div className="container mx-auto py-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="space-y-4">
            <h1 className="text-2xl font-bold text-red-600">Session Not Found</h1>
            <p className="text-muted-foreground">{error || 'The requested session could not be found.'}</p>
            <Link href="/interview-prep">
              <Button>Back to Interview Prep</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/interview-prep">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Interview Prep
            </Button>
          </Link>
        </div>

        {/* Session Overview */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-xl">{session.question_prompt}</CardTitle>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="outline">{session.question_category}</Badge>
                  <Badge variant="outline">{session.difficulty}</Badge>
                  <Badge variant={session.status === 'completed' ? 'default' : 'secondary'}>
                    {session.status}
                  </Badge>
                </div>
              </div>
              <div className="text-right">
                <div className={`text-3xl font-bold ${getScoreColor(session.final_score)}`}>
                  {session.final_score}/5
                </div>
                <p className="text-sm text-muted-foreground">Final Score</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Performance Metrics */}
            <div className="grid md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{session.attempts_count}</div>
                <p className="text-sm text-muted-foreground">Attempts</p>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${getScoreColor(session.best_score)}`}>
                  {session.best_score}/5
                </div>
                <p className="text-sm text-muted-foreground">Best Score</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{session.duration_minutes}m</div>
                <p className="text-sm text-muted-foreground">Duration</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {Math.round((session.final_score / 5) * 100)}%
                </div>
                <p className="text-sm text-muted-foreground">Performance</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Overall Performance</span>
                <span className="font-medium">{Math.round((session.final_score / 5) * 100)}%</span>
              </div>
              <Progress value={(session.final_score / 5) * 100} className="h-3" />
            </div>
          </CardContent>
        </Card>

        {/* Detailed Feedback (if available) */}
        {session.feedback && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                AI Performance Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Score Breakdown */}
              <div className="grid md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className={`text-lg font-semibold ${getScoreColor(session.feedback.technical_accuracy)}`}>
                    {session.feedback.technical_accuracy}/5
                  </div>
                  <p className="text-xs text-muted-foreground">Technical Accuracy</p>
                </div>
                <div className="text-center">
                  <div className={`text-lg font-semibold ${getScoreColor(session.feedback.structure_clarity)}`}>
                    {session.feedback.structure_clarity}/5
                  </div>
                  <p className="text-xs text-muted-foreground">Structure & Clarity</p>
                </div>
                <div className="text-center">
                  <div className={`text-lg font-semibold ${getScoreColor(session.feedback.completeness)}`}>
                    {session.feedback.completeness}/5
                  </div>
                  <p className="text-xs text-muted-foreground">Completeness</p>
                </div>
                <div className="text-center">
                  <div className={`text-lg font-semibold ${getScoreColor(session.feedback.communication)}`}>
                    {session.feedback.communication}/5
                  </div>
                  <p className="text-xs text-muted-foreground">Communication</p>
                </div>
              </div>

              {/* AI Summary */}
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h5 className="font-semibold text-blue-900 mb-2">🤖 AI Performance Summary:</h5>
                <p className="text-sm text-blue-800">{session.feedback.overall_assessment}</p>
              </div>

              {/* Strengths and Improvements */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h5 className="font-medium text-green-700 mb-3 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Strengths
                  </h5>
                  <ul className="space-y-2">
                    {session.feedback.strengths.map((strength, i) => (
                      <li key={i} className="flex gap-2 text-sm">
                        <span className="text-green-600">•</span>
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h5 className="font-medium text-orange-700 mb-3 flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    Areas for Improvement
                  </h5>
                  <ul className="space-y-2">
                    {session.feedback.improvement_priorities.map((improvement, i) => (
                      <li key={i} className="flex gap-2 text-sm">
                        <span className="text-orange-600">•</span>
                        <span>{improvement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Next Steps */}
              <div>
                <h5 className="font-medium text-blue-700 mb-3 flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Recommended Next Steps
                </h5>
                <ul className="space-y-2">
                  {session.feedback.recommended_next_steps.map((step, i) => (
                    <li key={i} className="flex gap-2 text-sm">
                      <span className="text-blue-600">{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Your Answer */}
        <Card>
          <CardHeader>
            <CardTitle>Your Answer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm whitespace-pre-wrap">{session.user_answer}</p>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4">
          <Link href="/interview-prep/new">
            <Button>Start New Interview</Button>
          </Link>
          <Link href="/interview-prep">
            <Button variant="outline">Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}