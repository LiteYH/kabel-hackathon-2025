"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { 
  Play, Pause, Square, RotateCcw, Send, Loader2, Timer, 
  Target, Trophy, TrendingUp, AlertCircle, CheckCircle2 
} from "lucide-react"
import { questionBankAPI, InterviewQuestion } from "@/lib/question-bank-api"
import { feedbackAPI, FeedbackResponse, SessionProgress, AIFeedback } from "@/lib/feedback-api"

interface TimerState {
  isRunning: boolean
  seconds: number
  startTime: number | null
}

export default function AnswerPracticePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const questionId = searchParams.get('questionId')
  
  // Question and session state
  const [question, setQuestion] = useState<InterviewQuestion | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [sessionProgress, setSessionProgress] = useState<SessionProgress | null>(null)
  
  // Answer state
  const [userAnswer, setUserAnswer] = useState("")
  const [feedback, setFeedback] = useState<AIFeedback | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [attemptNumber, setAttemptNumber] = useState(1)
  
  // Hint state
  const [hint, setHint] = useState<any>(null)
  const [showHint, setShowHint] = useState(false)
  const [isLoadingHint, setIsLoadingHint] = useState(false)
  
  // Timer state
  const [timer, setTimer] = useState<TimerState>({
    isRunning: false,
    seconds: 0,
    startTime: null
  })
  
  // UI state
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showFeedback, setShowFeedback] = useState(false)
  
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Load question and create session
  useEffect(() => {
    if (questionId) {
      loadQuestionAndCreateSession()
    } else {
      setError("No question selected")
      setLoading(false)
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [questionId])

  // Timer effect
  useEffect(() => {
    if (timer.isRunning) {
      timerRef.current = setInterval(() => {
        setTimer(prev => ({
          ...prev,
          seconds: prev.seconds + 1
        }))
      }, 1000)
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [timer.isRunning])

  const loadQuestionAndCreateSession = async () => {
    try {
      setLoading(true)
      
      // Load question details
      const questionData = await questionBankAPI.getQuestionById(questionId!)
      setQuestion(questionData.question)
      
      // Create practice session
      const sessionData = await feedbackAPI.createPracticeSession(questionId!)
      setSessionId(sessionData.session_id)
      
      // Load session progress
      const progress = await feedbackAPI.getSessionProgress(sessionData.session_id)
      setSessionProgress(progress)
      
      setLoading(false)
    } catch (err) {
      setError('Failed to load question and create session')
      setLoading(false)
    }
  }

  const startTimer = () => {
    setTimer({
      isRunning: true,
      seconds: 0,
      startTime: Date.now()
    })
    // Focus on textarea when starting
    if (textareaRef.current) {
      textareaRef.current.focus()
    }
  }

  const pauseTimer = () => {
    setTimer(prev => ({
      ...prev,
      isRunning: false
    }))
  }

  const stopTimer = () => {
    setTimer({
      isRunning: false,
      seconds: 0,
      startTime: null
    })
  }

  const resetSession = () => {
    setUserAnswer("")
    setFeedback(null)
    setHasSubmitted(false)
    setShowFeedback(false)
    stopTimer()
  }

  const submitAnswer = async (isRetry: boolean = false) => {
    if (!userAnswer.trim()) {
      setError("Please enter an answer before submitting")
      return
    }

    if (timer.seconds < 10) {
      setError("Please spend at least 10 seconds on your answer")
      return
    }

    try {
      setIsSubmitting(true)
      setError(null)
      
      // Pause timer
      pauseTimer()
      
      const currentAttempt = isRetry ? attemptNumber : (sessionProgress ? sessionProgress.attempts + 1 : 1)
      
      const feedbackResponse = isRetry 
        ? await feedbackAPI.retryAnswer({
            question_id: questionId!,
            user_answer: userAnswer,
            time_taken_seconds: timer.seconds,
            session_id: sessionId || undefined,
            attempt_number: currentAttempt
          })
        : await feedbackAPI.submitAnswer({
            question_id: questionId!,
            user_answer: userAnswer,
            time_taken_seconds: timer.seconds,
            session_id: sessionId || undefined,
            attempt_number: currentAttempt
          })
      
      if (feedbackResponse.success) {
        setFeedback(feedbackResponse.feedback)
        setHasSubmitted(true)
        setShowFeedback(true)
        setAttemptNumber(currentAttempt)
        
        // Complete the session if this is their final answer
        if (sessionId && !isRetry) {
          await feedbackAPI.completeSession(sessionId)
        }
        
        // Reload session progress
        if (sessionId) {
          const progress = await feedbackAPI.getSessionProgress(sessionId)
          setSessionProgress(progress)
        }
      } else {
        throw new Error(feedbackResponse.message || 'Failed to get feedback')
      }
      
    } catch (err) {
      console.error('Error submitting answer:', err)
      setError(err instanceof Error ? err.message : 'Failed to submit answer')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRetry = async () => {
    try {
      // Reset state for retry but keep the same session
      setUserAnswer("")
      setFeedback(null)
      setHasSubmitted(false)
      setShowFeedback(false)
      setShowHint(false)
      setHint(null)
      setError(null)
      
      // Reset timer but don't start it yet
      setTimer({
        isRunning: false,
        seconds: 0,
        startTime: null
      })
      
      // Increment attempt number for this session
      setAttemptNumber(prev => prev + 1)
      
      console.log(`🔄 Starting retry attempt #${attemptNumber + 1} for session: ${sessionId}`)
      
    } catch (err) {
      console.error('Error setting up retry:', err)
      setError('Failed to setup retry')
    }
  }

  const getHint = async () => {
    if (!questionId) return
    
    try {
      setIsLoadingHint(true)
      const hintResponse = await feedbackAPI.getQuestionHint(questionId, userAnswer)
      
      if (hintResponse.success) {
        setHint(hintResponse.hint)
        setShowHint(true)
      } else {
        throw new Error('Failed to get hint')
      }
      
    } catch (err) {
      console.error('Error getting hint:', err)
      setError(err instanceof Error ? err.message : 'Failed to get hint')
    } finally {
      setIsLoadingHint(false)
    }
  }

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const getScoreColor = (score: number): string => {
    if (score >= 4.5) return "text-green-600"  // 4.5-5: Excellent
    if (score >= 3.5) return "text-blue-600"   // 3.5-4.4: Good  
    if (score >= 2.5) return "text-yellow-600" // 2.5-3.4: Average
    if (score >= 1.5) return "text-orange-600" // 1.5-2.4: Below Average
    return "text-red-600"                       // 0-1.4: Poor
  }

  const getScoreBadgeColor = (score: number): string => {
    if (score >= 4.5) return "bg-green-100 text-green-800 border-green-200"
    if (score >= 3.5) return "bg-blue-100 text-blue-800 border-blue-200"
    if (score >= 2.5) return "bg-yellow-100 text-yellow-800 border-yellow-200"
    if (score >= 1.5) return "bg-orange-100 text-orange-800 border-orange-200"
    return "bg-red-100 text-red-800 border-red-200"
  }

  const tryAgain = () => {
    handleRetry()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mr-2" />
            <span>Loading question...</span>
          </div>
        </main>
      </div>
    )
  }

  if (error && !question) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
          <Card className="border-destructive/20 bg-destructive/5">
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <p className="text-destructive mb-4">{error}</p>
              <Button onClick={() => router.back()}>Go Back</Button>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold">Answer Practice</h1>
              <p className="text-muted-foreground">Practice your interview answers with AI feedback</p>
            </div>
            <Button variant="outline" onClick={() => router.back()}>
              Back to Questions
            </Button>
          </div>

          {/* Progress Indicator */}
          {sessionProgress && (
            <div className="flex gap-4 text-sm text-muted-foreground">
              <span>Attempt {sessionProgress.attempts + 1}</span>
              <Separator orientation="vertical" className="h-4" />
              <span>Best Score: {sessionProgress.best_score}/5</span>
              <Separator orientation="vertical" className="h-4" />
              <span>Can Retry: {sessionProgress.can_retry ? "Yes" : "No"}</span>
            </div>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Question Card */}
            {question && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{question.cs_field.replace('_', ' ')}</Badge>
                      <Badge variant="outline">{question.difficulty}</Badge>
                      <Badge variant="outline">{question.subcategory}</Badge>
                    </div>
                    <Badge variant="outline">{question.time_hint_minutes} min suggested</Badge>
                  </div>
                  <CardTitle className="text-xl">{question.prompt}</CardTitle>
                </CardHeader>
              </Card>
            )}

            {/* Timer and Controls */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Timer className="h-5 w-5" />
                  Practice Timer
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-3xl font-mono font-bold">
                    {formatTime(timer.seconds)}
                  </div>
                  <div className="flex gap-2">
                    {!timer.isRunning && timer.seconds === 0 && (
                      <Button onClick={startTimer} className="gap-2">
                        <Play className="h-4 w-4" />
                        Start
                      </Button>
                    )}
                    {timer.isRunning && (
                      <Button onClick={pauseTimer} variant="outline" className="gap-2">
                        <Pause className="h-4 w-4" />
                        Pause
                      </Button>
                    )}
                    {!timer.isRunning && timer.seconds > 0 && !hasSubmitted && (
                      <Button onClick={startTimer} variant="outline" className="gap-2">
                        <Play className="h-4 w-4" />
                        Resume
                      </Button>
                    )}
                    <Button onClick={resetSession} variant="outline" className="gap-2">
                      <RotateCcw className="h-4 w-4" />
                      Reset
                    </Button>
                  </div>
                </div>
                
                {question && (
                  <div className="text-sm text-muted-foreground">
                    Suggested time: {question.time_hint_minutes} minutes
                    {timer.seconds > question.time_hint_minutes * 60 && (
                      <span className="text-amber-600 ml-2">• Time exceeded</span>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Answer Input */}
            <Card>
              <CardHeader>
                <CardTitle>Your Answer</CardTitle>
                <CardDescription>
                  Type your complete answer below. Take your time to structure your response clearly.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  ref={textareaRef}
                  placeholder="Start typing your answer here..."
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  className="min-h-[300px] resize-none"
                  disabled={hasSubmitted}
                />
                
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-muted-foreground">
                    {userAnswer.length} characters • {userAnswer.split(/\s+/).filter(word => word.length > 0).length} words
                  </div>
                  
                  <div className="flex gap-2">
                    {hasSubmitted && showFeedback ? (
                      <div className="flex flex-col gap-3">
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground mb-2">
                            Want to improve your answer? Try again in the same session!
                          </p>
                        </div>
                        <div className="flex gap-2 justify-center">
                          <Button onClick={tryAgain} className="gap-2" variant="outline">
                            <RotateCcw className="h-4 w-4" />
                            Clear & Start Over
                          </Button>
                          {userAnswer.trim() && (
                            <Button 
                              onClick={() => submitAnswer(true)} 
                              disabled={isSubmitting}
                              className="gap-2"
                            >
                              {isSubmitting ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Send className="h-4 w-4" />
                              )}
                              Submit New Attempt
                            </Button>
                          )}
                        </div>
                      </div>
                    ) : hasSubmitted ? (
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">
                          Processing your answer...
                        </p>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Button 
                          onClick={() => submitAnswer(false)} 
                          disabled={!userAnswer.trim() || isSubmitting || timer.seconds < 10}
                          className="gap-2"
                        >
                          {isSubmitting ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Send className="h-4 w-4" />
                          )}
                          Submit Answer
                        </Button>
                        <Button 
                          onClick={getHint}
                          variant="outline"
                          disabled={isLoadingHint}
                          className="gap-2"
                        >
                          {isLoadingHint ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <AlertCircle className="h-4 w-4" />
                          )}
                          Get Hint
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
                
                {error && (
                  <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}
                
                {/* Hint Section */}
                {showHint && hint && (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
                    <h4 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                      <AlertCircle className="h-4 w-4" />
                      AI Hint & Guidance
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div>
                        <span className="font-medium text-blue-800">Approach:</span>
                        <p className="text-blue-700 mt-1">{hint.approach_hint}</p>
                      </div>
                      <div>
                        <span className="font-medium text-blue-800">Structure:</span>
                        <p className="text-blue-700 mt-1">{hint.structure_tip}</p>
                      </div>
                      <div>
                        <span className="font-medium text-blue-800">Key Concepts:</span>
                        <p className="text-blue-700 mt-1">{hint.key_concepts}</p>
                      </div>
                      <div className="p-3 bg-blue-100 rounded border border-blue-300">
                        <span className="font-medium text-blue-900">💡 </span>
                        <span className="text-blue-800">{hint.encouragement}</span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Session Stats */}
            {sessionProgress && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Session Progress
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-sm">Attempts</span>
                    <span className="font-semibold">{sessionProgress.attempts}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Best Score</span>
                    <Badge className={getScoreBadgeColor(sessionProgress.best_score)}>
                      {sessionProgress.best_score}/5
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Time Spent</span>
                    <span className="font-semibold">{sessionProgress.total_time_minutes}m</span>
                  </div>
                  {sessionProgress.improvement !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-sm">Improvement</span>
                      <span className={`font-semibold ${sessionProgress.improvement > 0 ? 'text-green-600' : sessionProgress.improvement < 0 ? 'text-red-600' : 'text-muted-foreground'}`}>
                        {sessionProgress.improvement > 0 ? '+' : ''}{sessionProgress.improvement}
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Expected Points */}
            {question && question.expected_points && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Key Points to Address</CardTitle>
                  <CardDescription>Consider covering these areas in your answer</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {question.expected_points.map((point, index) => (
                      <div key={point.id} className="flex gap-3">
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-semibold">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{point.bullet_text}</p>
                          {point.explanation && (
                            <p className="text-xs text-muted-foreground mt-1">{point.explanation}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Feedback Section */}
        {showFeedback && feedback && (
          <div className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-6 w-6 text-primary" />
                  AI Feedback & Analysis
                </CardTitle>
                <CardDescription>
                  Detailed feedback on your answer with actionable suggestions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Overall Score */}
                <div className="text-center p-6 bg-muted/30 rounded-lg">
                  <div className={`text-4xl font-bold mb-2 ${getScoreColor(feedback.overall_score)}`}>
                    {feedback.overall_score}/5
                  </div>
                  <Badge className={getScoreBadgeColor(feedback.overall_score)} variant="outline">
                    {feedback.overall_level.replace('_', ' ')}
                  </Badge>
                  <p className="text-sm text-muted-foreground mt-2">Overall Performance</p>
                </div>

                {/* Score Breakdown */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Technical Accuracy</span>
                      <span className={`font-bold ${getScoreColor(feedback.technical_accuracy.score)}`}>
                        {feedback.technical_accuracy.score}/5
                      </span>
                    </div>
                    <Progress value={feedback.technical_accuracy.score * 10} className="h-2" />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Structure & Clarity</span>
                      <span className={`font-bold ${getScoreColor(feedback.structure_clarity.score)}`}>
                        {feedback.structure_clarity.score}/5
                      </span>
                    </div>
                    <Progress value={feedback.structure_clarity.score * 10} className="h-2" />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Completeness</span>
                      <span className={`font-bold ${getScoreColor(feedback.completeness.score)}`}>
                        {feedback.completeness.score}/5
                      </span>
                    </div>
                    <Progress value={feedback.completeness.score * 10} className="h-2" />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Communication</span>
                      <span className={`font-bold ${getScoreColor(feedback.communication.score)}`}>
                        {feedback.communication.score}/5
                      </span>
                    </div>
                    <Progress value={feedback.communication.score * 10} className="h-2" />
                  </div>
                </div>

                {/* Overall Assessment */}
                <div>
                  <h4 className="font-semibold mb-2">Overall Assessment</h4>
                  <p className="text-sm text-muted-foreground">{feedback.overall_assessment}</p>
                </div>

                {/* Strengths and Areas for Improvement */}
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      Strengths
                    </h4>
                    <ul className="space-y-2">
                      {feedback.strengths.map((strength, index) => (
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
                      Improvement Priorities
                    </h4>
                    <ul className="space-y-2">
                      {feedback.improvement_priorities.map((priority, index) => (
                        <li key={index} className="flex gap-2 text-sm">
                          <span className="text-blue-600">•</span>
                          <span>{priority}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Missing Key Points */}
                {feedback.missing_key_points.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-3">Missing Key Points</h4>
                    <ul className="space-y-2">
                      {feedback.missing_key_points.map((point, index) => (
                        <li key={index} className="flex gap-2 text-sm">
                          <span className="text-amber-600">•</span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Recommended Next Steps */}
                <div>
                  <h4 className="font-semibold mb-3">Recommended Next Steps</h4>
                  <ul className="space-y-2">
                    {feedback.recommended_next_steps.map((step, index) => (
                      <li key={index} className="flex gap-2 text-sm">
                        <span className="text-primary">•</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  )
}