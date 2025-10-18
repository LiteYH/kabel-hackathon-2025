"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Heart, Play, Pause, RotateCcw } from "lucide-react"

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
  const [timeLeft, setTimeLeft] = useState(phaseConfig.inhale.duration)
  const [cyclesCompleted, setCyclesCompleted] = useState(0)
  const totalCycles = 5

  useEffect(() => {
    if (!isActive) return

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Move to next phase
          const phases: Phase[] = ["inhale", "hold", "exhale", "rest"]
          const currentIndex = phases.indexOf(phase)
          const nextPhase = phases[(currentIndex + 1) % phases.length]

          if (nextPhase === "inhale") {
            setCyclesCompleted((prev) => prev + 1)
          }

          setPhase(nextPhase)
          return phaseConfig[nextPhase].duration
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [isActive, phase])

  useEffect(() => {
    if (cyclesCompleted >= totalCycles) {
      setIsActive(false)
    }
  }, [cyclesCompleted])

  const handleStart = () => {
    setIsActive(true)
  }

  const handlePause = () => {
    setIsActive(false)
  }

  const handleReset = () => {
    setIsActive(false)
    setPhase("inhale")
    setTimeLeft(phaseConfig.inhale.duration)
    setCyclesCompleted(0)
  }

  const progress = ((totalCycles - cyclesCompleted) / totalCycles) * 100
  const currentConfig = phaseConfig[phase]
  const phaseProgress = ((currentConfig.duration - timeLeft) / currentConfig.duration) * 100

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="h-6 w-6 text-success" />
          4-7-8 Breathing Exercise
        </CardTitle>
        <CardDescription>
          A proven technique to calm your nervous system. Complete {totalCycles} cycles.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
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
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <p className="mb-2 text-sm font-semibold">How it Works:</p>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>• Inhale quietly through your nose for 4 seconds</li>
              <li>• Hold your breath for 7 seconds</li>
              <li>• Exhale completely through your mouth for 8 seconds</li>
              <li>• Rest for 2 seconds before the next cycle</li>
            </ul>
          </CardContent>
        </Card>

        {/* Controls */}
        <div className="flex gap-3">
          {!isActive && cyclesCompleted < totalCycles && (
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
