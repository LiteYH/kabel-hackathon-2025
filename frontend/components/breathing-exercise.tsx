"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Heart, Play, Pause, RotateCcw, Loader2 } from "lucide-react"
import { coachingAPI, BreathingPattern, BreathingTechnique } from "@/lib/coaching-api"

interface BreathingExerciseProps {
  onComplete: () => void
}

type Phase = "inhale" | "hold" | "exhale" | "rest"

const phaseConfig = {
  inhale: { duration: 4, label: "Breathe In", color: "text-primary" },
  hold: { duration: 7, label: "Hold", color: "text-accent" },
  exhale: { duration: 8, label: "Breathe Out", color: "text-success" },
  rest: { duration: 2, label: "Rest", color: "text-muted-foreground" },
}

export function BreathingExercise({ onComplete }: BreathingExerciseProps) {
  const [isActive, setIsActive] = useState(false)
  const [phase, setPhase] = useState<Phase>("inhale")
  const [timeLeft, setTimeLeft] = useState(4)
  const [cyclesCompleted, setCyclesCompleted] = useState(0)
  const [currentPattern, setCurrentPattern] = useState<BreathingPattern | null>(null)
  const [availableTechniques, setAvailableTechniques] = useState<BreathingTechnique[]>([])
  const [selectedTechnique, setSelectedTechnique] = useState<string>("4_7_8")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load available techniques on component mount
  useEffect(() => {
    loadTechniques()
  }, [])

  // Load pattern when technique changes
  useEffect(() => {
    if (selectedTechnique) {
      loadPattern(selectedTechnique)
    }
  }, [selectedTechnique])

  const loadTechniques = async () => {
    try {
      const response = await coachingAPI.getBreathingTechniques()
      setAvailableTechniques(response.techniques)
      setLoading(false)
    } catch (err) {
      setError('Failed to load breathing techniques')
      setLoading(false)
    }
  }

  const loadPattern = async (technique: string) => {
    try {
      const pattern = await coachingAPI.getBreathingPattern(technique)
      setCurrentPattern(pattern)
      
      // Reset exercise state when pattern changes
      setIsActive(false)
      setCyclesCompleted(0)
      setPhase("inhale")
      if (pattern.steps.length > 0) {
        setTimeLeft(pattern.steps[0].duration)
      }
    } catch (err) {
      setError('Failed to load breathing pattern')
    }
  }

  const totalCycles = currentPattern?.cycles || 5
  const patternSteps = currentPattern?.steps || []

  useEffect(() => {
    if (!isActive || !currentPattern) return

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Move to next phase
          const currentStepIndex = patternSteps.findIndex(step => step.phase === phase)
          const nextStepIndex = (currentStepIndex + 1) % patternSteps.length
          const nextStep = patternSteps[nextStepIndex]

          if (nextStep.phase === "inhale") {
            setCyclesCompleted((prev) => prev + 1)
          }

          setPhase(nextStep.phase as Phase)
          return nextStep.duration
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [isActive, phase, currentPattern, patternSteps])

  useEffect(() => {
    if (cyclesCompleted >= totalCycles) {
      setIsActive(false)
      handleExerciseComplete()
    }
  }, [cyclesCompleted, totalCycles])

  const handleExerciseComplete = async () => {
    if (currentPattern) {
      try {
        await coachingAPI.markExerciseComplete(
          'breathing',
          currentPattern.total_duration,
          currentPattern.technique
        )
      } catch (err) {
        console.error('Failed to record exercise completion:', err)
      }
    }
  }

  const handleStart = () => {
    setIsActive(true)
  }

  const handlePause = () => {
    setIsActive(false)
  }

  const handleReset = () => {
    setIsActive(false)
    setPhase("inhale")
    if (patternSteps.length > 0) {
      setTimeLeft(patternSteps[0].duration)
    }
    setCyclesCompleted(0)
  }

  const progress = ((totalCycles - cyclesCompleted) / totalCycles) * 100
  
  // Get current step info
  const currentStep = patternSteps.find(step => step.phase === phase)
  const currentConfig = currentStep ? {
    duration: currentStep.duration,
    label: currentStep.instruction,
    color: phaseConfig[phase as keyof typeof phaseConfig]?.color || "text-primary"
  } : phaseConfig[phase as keyof typeof phaseConfig]
  
  const phaseProgress = currentConfig ? ((currentConfig.duration - timeLeft) / currentConfig.duration) * 100 : 0

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading breathing exercises...</span>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-destructive">{error}</p>
          <Button onClick={loadTechniques} className="mt-4">
            Try Again
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="h-6 w-6 text-success" />
          {currentPattern?.description || "Breathing Exercise"}
        </CardTitle>
        <CardDescription>
          {currentPattern ? `Complete ${totalCycles} cycles. ` : ''}
          Choose a technique that works best for you.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Technique Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Choose Breathing Technique:</label>
          <Select 
            value={selectedTechnique} 
            onValueChange={setSelectedTechnique}
            disabled={isActive}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a breathing technique" />
            </SelectTrigger>
            <SelectContent>
              {availableTechniques.map((technique) => (
                <SelectItem key={technique.technique} value={technique.technique}>
                  <div className="flex flex-col">
                    <span className="font-medium">{technique.name}</span>
                    <span className="text-xs text-muted-foreground">{technique.description}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {currentPattern && (
            <div className="flex gap-2">
              <Badge variant="outline">{currentPattern.total_duration}s total</Badge>
              <Badge variant="outline">{totalCycles} cycles</Badge>
            </div>
          )}
        </div>
        {/* Breathing Circle */}
        <div className="flex flex-col items-center justify-center py-8">
          <div
            className={`flex h-48 w-48 items-center justify-center rounded-full border-8 transition-all duration-1000 ${
              phase === "inhale"
                ? "scale-110 border-primary bg-primary/10"
                : phase === "hold"
                  ? "scale-110 border-accent bg-accent/10"
                  : phase === "exhale"
                    ? "scale-90 border-success bg-success/10"
                    : "scale-100 border-muted bg-muted/10"
            }`}
          >
            <div className="text-center">
              <p className={`text-2xl font-bold ${currentConfig.color}`}>{currentConfig.label}</p>
              <p className="text-4xl font-bold">{timeLeft}</p>
            </div>
          </div>
        </div>

        {/* Phase Progress */}
        <div>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium">Current Phase</span>
            <span className="text-muted-foreground">{currentConfig.label}</span>
          </div>
          <Progress value={phaseProgress} className="h-2" />
        </div>

        {/* Cycle Progress */}
        <div>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium">Cycles Completed</span>
            <span className="text-muted-foreground">
              {cyclesCompleted} / {totalCycles}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Instructions */}
        {currentPattern && (
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-4">
              <p className="mb-2 text-sm font-semibold">How it Works:</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {patternSteps.map((step, index) => (
                  <li key={index}>• {step.instruction} ({step.duration}s)</li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted-foreground">
                <strong>Benefit:</strong> {availableTechniques.find(t => t.technique === selectedTechnique)?.benefit}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Controls */}
        <div className="flex gap-3">
          {!isActive && cyclesCompleted < totalCycles && currentPattern && (
            <Button onClick={handleStart} className="flex-1 gap-2">
              <Play className="h-4 w-4" />
              {cyclesCompleted === 0 ? "Start Exercise" : "Resume"}
            </Button>
          )}

          {isActive && (
            <Button onClick={handlePause} variant="outline" className="flex-1 gap-2 bg-transparent">
              <Pause className="h-4 w-4" />
              Pause
            </Button>
          )}

          <Button onClick={handleReset} variant="outline" className="gap-2 bg-transparent">
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </div>

        {cyclesCompleted >= totalCycles && (
          <Card className="border-success/20 bg-success/5">
            <CardContent className="p-4 text-center">
              <p className="mb-3 font-semibold text-success">Exercise Complete!</p>
              <p className="mb-4 text-sm text-muted-foreground">
                Great job! You should feel calmer and more centered now.
              </p>
              <Button onClick={onComplete} className="w-full">
                Mark as Complete
              </Button>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  )
}
