"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight, CheckCircle2, XCircle, Loader2, Award } from "lucide-react"
import { cn } from "@/lib/utils"

interface QuizQuestion {
  id: number
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

interface QuizCardProps {
  questions: QuizQuestion[]
  field: string
  onComplete?: (results: any) => void
}

interface QuestionResult {
  questionId: number
  question: string
  userAnswer: string
  correctAnswer: string
  isCorrect: boolean
  feedback: string
}

export function QuizCard({ questions, field, onComplete }: QuizCardProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [isValidating, setIsValidating] = useState(false)
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; feedback: string } | null>(null)
  const [results, setResults] = useState<QuestionResult[]>([])
  const [isComplete, setIsComplete] = useState(false)
  const [summary, setSummary] = useState<any>(null)
  const [isLoadingSummary, setIsLoadingSummary] = useState(false)

  const currentQuestion = questions[currentQuestionIndex]
  const isLastQuestion = currentQuestionIndex === questions.length - 1
  const hasAnswered = feedback !== null

  const handleAnswerSelect = (optionIndex: number) => {
    if (!hasAnswered) {
      setSelectedAnswer(optionIndex)
    }
  }

  const handleSubmitAnswer = async () => {
    if (selectedAnswer === null) return

    setIsValidating(true)
    
    try {
      const response = await fetch("http://localhost:8000/api/v1/transparency/validate-answer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: currentQuestion.question,
          userAnswer: currentQuestion.options[selectedAnswer],
          correctAnswer: currentQuestion.options[currentQuestion.correctAnswer],
          explanation: currentQuestion.explanation,
        }),
      })

      const data = await response.json()
      setFeedback(data)

      // Store result
      const result: QuestionResult = {
        questionId: currentQuestion.id,
        question: currentQuestion.question,
        userAnswer: currentQuestion.options[selectedAnswer],
        correctAnswer: currentQuestion.options[currentQuestion.correctAnswer],
        isCorrect: data.isCorrect,
        feedback: data.feedback,
      }
      
      setResults([...results, result])
    } catch (error) {
      console.error("Error validating answer:", error)
      setFeedback({
        isCorrect: selectedAnswer === currentQuestion.correctAnswer,
        feedback: "Unable to validate answer. Please check your connection.",
      })
    } finally {
      setIsValidating(false)
    }
  }

  const handleNext = () => {
    if (isLastQuestion) {
      handleComplete()
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setSelectedAnswer(null)
      setFeedback(null)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
      setSelectedAnswer(null)
      setFeedback(null)
    }
  }

  const handleComplete = async () => {
    setIsComplete(true)
    setIsLoadingSummary(true)

    try {
      // Prepare data for summary
      const questionsData = results.map((r) => ({
        question: r.question,
        userAnswer: r.userAnswer,
        correctAnswer: r.correctAnswer,
        isCorrect: r.isCorrect,
      }))

      const response = await fetch("http://localhost:8000/api/v1/transparency/quiz-summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          field: field,
          questionsData: questionsData,
        }),
      })

      const summaryData = await response.json()
      setSummary(summaryData)
      
      if (onComplete) {
        onComplete({ results, summary: summaryData })
      }
    } catch (error) {
      console.error("Error generating summary:", error)
      // Fallback summary
      const correctCount = results.filter((r) => r.isCorrect).length
      setSummary({
        score: (correctCount / results.length) * 100,
        correct: correctCount,
        total: results.length,
        overallFeedback: `You scored ${correctCount}/${results.length}!`,
        strengths: ["Completing the quiz"],
        areasToImprove: ["Review missed questions"],
        recommendations: "Keep practicing!",
      })
    } finally {
      setIsLoadingSummary(false)
    }
  }

  if (isComplete && summary) {
    return (
      <Card className="w-full">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Award className="w-16 h-16 text-yellow-500" />
          </div>
          <CardTitle className="text-2xl">Quiz Complete! 🎉</CardTitle>
          <CardDescription>Here's your performance summary</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Score */}
          <div className="text-center">
            <div className="text-5xl font-bold mb-2">
              {summary.score.toFixed(0)}%
            </div>
            <p className="text-muted-foreground">
              {summary.correct} out of {summary.total} correct
            </p>
          </div>

          {/* Overall Feedback */}
          <div className="bg-muted p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Overall Feedback</h3>
            <p className="text-sm">{summary.overallFeedback}</p>
          </div>

          {/* Strengths */}
          <div>
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              Strengths
            </h3>
            <ul className="space-y-1">
              {summary.strengths.map((strength: string, idx: number) => (
                <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                  <span className="text-green-500 mt-1">•</span>
                  {strength}
                </li>
              ))}
            </ul>
          </div>

          {/* Areas to Improve */}
          <div>
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <XCircle className="w-4 h-4 text-orange-500" />
              Areas to Improve
            </h3>
            <ul className="space-y-1">
              {summary.areasToImprove.map((area: string, idx: number) => (
                <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                  <span className="text-orange-500 mt-1">•</span>
                  {area}
                </li>
              ))}
            </ul>
          </div>

          {/* Recommendations */}
          <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Recommendations</h3>
            <p className="text-sm">{summary.recommendations}</p>
          </div>

          {/* Results Breakdown */}
          <div>
            <h3 className="font-semibold mb-3">Question Breakdown</h3>
            <div className="space-y-2">
              {results.map((result, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "p-3 rounded-lg border text-sm",
                    result.isCorrect
                      ? "bg-green-500/10 border-green-500/20"
                      : "bg-red-500/10 border-red-500/20"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-medium">Q{idx + 1}:</span>
                    {result.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-muted-foreground mt-1 text-xs">{result.feedback}</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (isLoadingSummary) {
    return (
      <Card className="w-full">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Loader2 className="w-12 h-12 animate-spin text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Generating your personalized summary...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <Badge variant="outline">
            Question {currentQuestionIndex + 1} of {questions.length}
          </Badge>
          <div className="flex gap-1">
            {questions.map((_, idx) => (
              <div
                key={idx}
                className={cn(
                  "w-2 h-2 rounded-full transition-colors",
                  idx < currentQuestionIndex
                    ? "bg-green-500"
                    : idx === currentQuestionIndex
                    ? "bg-blue-500"
                    : "bg-muted"
                )}
              />
            ))}
          </div>
        </div>
        <CardTitle className="text-xl">{currentQuestion.question}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {currentQuestion.options.map((option, index) => {
          const isSelected = selectedAnswer === index
          const isCorrect = index === currentQuestion.correctAnswer
          const showResult = hasAnswered

          return (
            <button
              key={index}
              onClick={() => handleAnswerSelect(index)}
              disabled={hasAnswered}
              className={cn(
                "w-full p-4 text-left rounded-lg border-2 transition-all",
                "hover:border-blue-500 hover:bg-blue-500/5",
                "disabled:cursor-not-allowed",
                isSelected && !showResult && "border-blue-500 bg-blue-500/10",
                showResult && isCorrect && "border-green-500 bg-green-500/10",
                showResult && isSelected && !isCorrect && "border-red-500 bg-red-500/10",
                !isSelected && !showResult && "border-border"
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5",
                    isSelected && !showResult && "border-blue-500 bg-blue-500",
                    showResult && isCorrect && "border-green-500 bg-green-500",
                    showResult && isSelected && !isCorrect && "border-red-500 bg-red-500",
                    !isSelected && !showResult && "border-muted-foreground"
                  )}
                >
                  {showResult && isCorrect && <CheckCircle2 className="w-4 h-4 text-white" />}
                  {showResult && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-white" />}
                  {isSelected && !showResult && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
                <span className="text-sm font-medium">{option}</span>
              </div>
            </button>
          )
        })}

        {/* Feedback */}
        {feedback && (
          <div
            className={cn(
              "p-4 rounded-lg border-2 mt-4",
              feedback.isCorrect
                ? "bg-green-500/10 border-green-500/20"
                : "bg-orange-500/10 border-orange-500/20"
            )}
          >
            <div className="flex items-start gap-2">
              {feedback.isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <h4 className="font-semibold mb-1">
                  {feedback.isCorrect ? "Correct! 🎉" : "Not quite right"}
                </h4>
                <p className="text-sm text-muted-foreground">{feedback.feedback}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0 || isValidating}
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          Previous
        </Button>
        
        {!hasAnswered ? (
          <Button
            onClick={handleSubmitAnswer}
            disabled={selectedAnswer === null || isValidating}
          >
            {isValidating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Checking...
              </>
            ) : (
              "Submit Answer"
            )}
          </Button>
        ) : (
          <Button onClick={handleNext}>
            {isLastQuestion ? "View Results" : "Next Question"}
            {!isLastQuestion && <ChevronRight className="w-4 h-4 ml-2" />}
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
