"use client"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import type { JobRecommendation } from "@/lib/mock-data"
import { Mic, MicOff, Send, CheckCircle2, AlertCircle, Lightbulb, ArrowRight, Home } from "lucide-react"
import { useRouter } from "next/navigation"

interface InterviewSimulatorProps {
  job: JobRecommendation
  onExit: () => void
}

interface Question {
  id: number
  text: string
  type: "behavioral" | "technical" | "situational"
  answered: boolean
  userAnswer?: string
  feedback?: {
    score: number
    strengths: string[]
    improvements: string[]
    suggestion: string
  }
}

const generateQuestions = (job: JobRecommendation): Question[] => {
  return [
    {
      id: 1,
      text: "Tell me about yourself and why you're interested in this role.",
      type: "behavioral",
      answered: false,
    },
    {
      id: 2,
      text: `Can you explain your experience with ${job.matchingSkills[0]}? Walk me through a project where you used it.`,
      type: "technical",
      answered: false,
    },
    {
      id: 3,
      text: "Describe a time when you faced a significant challenge in a project. How did you overcome it?",
      type: "behavioral",
      answered: false,
    },
    {
      id: 4,
      text: `How would you approach learning ${job.missingSkills[0]?.skillName || "a new technology"} if you joined our team?`,
      type: "situational",
      answered: false,
    },
    {
      id: 5,
      text: "Tell me about a time when you had to work with a difficult team member. How did you handle it?",
      type: "behavioral",
      answered: false,
    },
  ]
}

const generateFeedback = (answer: string, question: Question) => {
  const wordCount = answer.split(" ").length
  const hasSTAR = answer.toLowerCase().includes("situation") || answer.toLowerCase().includes("result")
  const hasSpecifics = /\d+/.test(answer) || answer.includes("%")

  let score = 3
  const strengths: string[] = []
  const improvements: string[] = []

  if (wordCount > 100) {
    score += 0.5
    strengths.push("Detailed response")
  } else if (wordCount < 50) {
    improvements.push("Provide more detail and specific examples")
  }

  if (hasSTAR && question.type === "behavioral") {
    score += 0.5
    strengths.push("Used STAR method effectively")
  } else if (question.type === "behavioral") {
    improvements.push("Try using the STAR method (Situation, Task, Action, Result)")
  }

  if (hasSpecifics) {
    score += 0.5
    strengths.push("Included quantifiable results")
  } else {
    improvements.push("Add specific metrics or outcomes to strengthen your answer")
  }

  if (answer.toLowerCase().includes("team") || answer.toLowerCase().includes("collaborate")) {
    strengths.push("Demonstrated teamwork skills")
  }

  const suggestions = [
    "Consider adding more context about the company and role in your answer.",
    "Try to connect your experience more directly to the job requirements.",
    "Practice speaking more concisely while maintaining key details.",
    "Great answer! Keep practicing to maintain this level of quality.",
  ]

  return {
    score: Math.min(5, score),
    strengths: strengths.length > 0 ? strengths : ["Clear communication"],
    improvements: improvements.length > 0 ? improvements : ["Keep up the good work!"],
    suggestion: suggestions[Math.floor(Math.random() * suggestions.length)],
  }
}

export function InterviewSimulator({ job, onExit }: InterviewSimulatorProps) {
  const router = useRouter()
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [currentAnswer, setCurrentAnswer] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    setQuestions(generateQuestions(job))
  }, [job])

  const currentQuestion = questions[currentQuestionIndex]
  const progress = (currentQuestionIndex / questions.length) * 100

  const handleSubmitAnswer = () => {
    if (!currentAnswer.trim()) return

    const feedback = generateFeedback(currentAnswer, currentQuestion)

    const updatedQuestions = [...questions]
    updatedQuestions[currentQuestionIndex] = {
      ...currentQuestion,
      answered: true,
      userAnswer: currentAnswer,
      feedback,
    }
    setQuestions(updatedQuestions)
    setCurrentAnswer("")

    // Move to next question or complete
    if (currentQuestionIndex < questions.length - 1) {
      setTimeout(() => {
        setCurrentQuestionIndex(currentQuestionIndex + 1)
      }, 3000)
    } else {
      setTimeout(() => {
        setIsComplete(true)
      }, 3000)
    }
  }

  const calculateOverallScore = () => {
    const answeredQuestions = questions.filter((q) => q.answered && q.feedback)
    if (answeredQuestions.length === 0) return 0
    const totalScore = answeredQuestions.reduce((acc, q) => acc + (q.feedback?.score || 0), 0)
    return (totalScore / answeredQuestions.length).toFixed(1)
  }

  if (!currentQuestion) {
    return null
  }

  if (isComplete) {
    const overallScore = calculateOverallScore()
    const allStrengths = questions
      .filter((q) => q.feedback)
      .flatMap((q) => q.feedback!.strengths)
      .filter((s, i, arr) => arr.indexOf(s) === i)
    const allImprovements = questions
      .filter((q) => q.feedback)
      .flatMap((q) => q.feedback!.improvements)
      .filter((s, i, arr) => arr.indexOf(s) === i)

    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
          <Card className="border-success/20 bg-success/5">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/20">
                <CheckCircle2 className="h-8 w-8 text-success" />
              </div>
              <CardTitle className="text-2xl">Interview Complete!</CardTitle>
              <CardDescription>Great job! Here's your performance summary</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Overall Score</p>
                <p className="text-4xl font-bold text-success">{overallScore}/5</p>
              </div>

              <div>
                <h3 className="mb-3 flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                  Strengths Identified
                </h3>
                <div className="flex flex-wrap gap-2">
                  {allStrengths.map((strength, i) => (
                    <Badge key={i} variant="outline" className="border-success/30 bg-success/5 text-success">
                      {strength}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-3 flex items-center gap-2 font-semibold">
                  <AlertCircle className="h-5 w-5 text-warning" />
                  Areas to Improve
                </h3>
                <div className="flex flex-wrap gap-2">
                  {allImprovements.map((improvement, i) => (
                    <Badge key={i} variant="outline" className="border-warning/30 bg-warning/5 text-warning">
                      {improvement}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Question-by-Question Breakdown</h3>
                {questions.map((q, i) => (
                  <Card key={q.id}>
                    <CardContent className="p-4">
                      <div className="mb-2 flex items-start justify-between">
                        <p className="text-sm font-medium">Question {i + 1}</p>
                        <Badge variant="secondary">{q.feedback?.score}/5</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{q.text}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="flex gap-3">
                <Button onClick={() => router.push("/interview-prep")} className="flex-1">
                  <Home className="mr-2 h-4 w-4" />
                  Back to Interview Prep
                </Button>
                <Button variant="outline" onClick={onExit} className="bg-transparent">
                  Start New Interview
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Progress */}
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium">
              Question {currentQuestionIndex + 1} of {questions.length}
            </span>
            <span className="text-muted-foreground">{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Current Question */}
        {!currentQuestion.answered ? (
          <Card>
            <CardHeader>
              <div className="mb-2 flex items-center gap-2">
                <Badge variant="secondary">{currentQuestion.type}</Badge>
              </div>
              <CardTitle className="text-xl">{currentQuestion.text}</CardTitle>
              <CardDescription>Take your time and provide a detailed answer</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                placeholder="Type your answer here..."
                className="min-h-[200px]"
              />

              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsRecording(!isRecording)}
                  className={isRecording ? "border-destructive text-destructive bg-transparent" : "bg-transparent"}
                >
                  {isRecording ? (
                    <>
                      <MicOff className="mr-2 h-4 w-4" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="mr-2 h-4 w-4" />
                      Voice Input
                    </>
                  )}
                </Button>

                <Button onClick={handleSubmitAnswer} disabled={!currentAnswer.trim()}>
                  Submit Answer
                  <Send className="ml-2 h-4 w-4" />
                </Button>
              </div>

              {currentQuestion.type === "behavioral" && (
                <Card className="border-accent/20 bg-accent/5">
                  <CardContent className="p-4">
                    <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
                      <Lightbulb className="h-4 w-4 text-accent" />
                      STAR Method Tip
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Structure your answer: <strong>Situation</strong> (context), <strong>Task</strong> (your
                      responsibility), <strong>Action</strong> (what you did), <strong>Result</strong> (outcome)
                    </p>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <div className="mb-2 flex items-center justify-between">
                <Badge variant="secondary">{currentQuestion.type}</Badge>
                <Badge variant="default" className="bg-success">
                  {currentQuestion.feedback?.score}/5
                </Badge>
              </div>
              <CardTitle className="text-xl">{currentQuestion.text}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="mb-2 text-sm font-medium">Your Answer</p>
                <p className="rounded-lg border bg-background p-3 text-sm">{currentQuestion.userAnswer}</p>
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  Strengths
                </h3>
                <div className="flex flex-wrap gap-2">
                  {currentQuestion.feedback?.strengths.map((strength, i) => (
                    <Badge key={i} variant="outline" className="border-success/30 bg-success/5 text-success">
                      {strength}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <AlertCircle className="h-4 w-4 text-warning" />
                  Areas to Improve
                </h3>
                <div className="flex flex-wrap gap-2">
                  {currentQuestion.feedback?.improvements.map((improvement, i) => (
                    <Badge key={i} variant="outline" className="border-warning/30 bg-warning/5 text-warning">
                      {improvement}
                    </Badge>
                  ))}
                </div>
              </div>

              <Card className="border-accent/20 bg-accent/5">
                <CardContent className="p-4">
                  <p className="flex items-start gap-2 text-sm">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>{currentQuestion.feedback?.suggestion}</span>
                  </p>
                </CardContent>
              </Card>

              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                {currentQuestionIndex < questions.length - 1 ? (
                  <>
                    Moving to next question
                    <ArrowRight className="h-4 w-4 animate-pulse" />
                  </>
                ) : (
                  <>Preparing your results...</>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
