"use client"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BreathingExercise } from "@/components/breathing-exercise"
import { Heart, Brain, Sparkles, BookOpen, Play, CheckCircle2, Loader2, TrendingUp } from "lucide-react"
import { coachingAPI, DailyProgress, VisualizationScript } from "@/lib/coaching-api"

const techniques = [
  {
    id: "breathing",
    title: "Breathing Exercises",
    description: "Calm your nerves with guided breathing techniques",
    icon: Heart,
    color: "text-success",
  },
  {
    id: "visualization",
    title: "Visualization",
    description: "Picture yourself succeeding in the interview",
    icon: Brain,
    color: "text-primary",
  },
  {
    id: "affirmations",
    title: "Positive Affirmations",
    description: "Build confidence with empowering statements",
    icon: Sparkles,
    color: "text-accent",
  },
  {
    id: "tips",
    title: "Quick Tips",
    description: "Practical advice for managing interview anxiety",
    icon: BookOpen,
    color: "text-warning",
  },
]

const affirmations = [
  "I am well-prepared and capable of handling any question.",
  "My skills and experience make me a valuable candidate.",
  "I communicate clearly and confidently.",
  "I am calm, focused, and ready to showcase my abilities.",
  "Every interview is an opportunity to learn and grow.",
  "I trust in my preparation and my abilities.",
  "I bring unique value to any team I join.",
  "I am confident in my technical skills and problem-solving abilities.",
]

const visualizationSteps = [
  {
    step: 1,
    title: "Find a Quiet Space",
    description: "Sit comfortably and close your eyes. Take a few deep breaths to center yourself.",
  },
  {
    step: 2,
    title: "Picture the Interview Room",
    description:
      "Imagine yourself entering the interview space. Notice the details - the room, the interviewer's friendly face.",
  },
  {
    step: 3,
    title: "See Yourself Succeeding",
    description:
      "Visualize yourself answering questions confidently, making eye contact, and engaging in natural conversation.",
  },
  {
    step: 4,
    title: "Feel the Positive Emotions",
    description:
      "Experience the feelings of confidence, competence, and satisfaction as you perform well in the interview.",
  },
  {
    step: 5,
    title: "End with Gratitude",
    description: "Thank yourself for the preparation and open your eyes feeling confident and ready.",
  },
]

const quickTips = [
  {
    category: "Before the Interview",
    tips: [
      "Research the company thoroughly - knowing more reduces anxiety",
      "Prepare answers to common questions using the STAR method",
      "Practice with a friend or use our mock interview simulator",
      "Get a good night's sleep and eat a healthy meal",
      "Arrive early to avoid rushing and give yourself time to settle",
    ],
  },
  {
    category: "During the Interview",
    tips: [
      "Take a moment to think before answering - silence is okay",
      "If you don't understand a question, ask for clarification",
      "Focus on your breathing if you feel nervous",
      "Remember: the interviewer wants you to succeed",
      "It's okay to say 'I don't know' and explain how you'd find the answer",
    ],
  },
  {
    category: "Managing Physical Symptoms",
    tips: [
      "Practice the 4-7-8 breathing technique: inhale for 4, hold for 7, exhale for 8",
      "Ground yourself by noticing 5 things you can see, 4 you can touch, 3 you can hear",
      "Keep water nearby - sipping water can help calm nerves",
      "Do power poses before the interview to boost confidence",
      "Remember: some nervousness is normal and can actually improve performance",
    ],
  },
]

export default function AnxietyCoachingPage() {
  const [selectedTechnique, setSelectedTechnique] = useState<string | null>(null)
  const [completedExercises, setCompletedExercises] = useState<string[]>([])
  const [dailyProgress, setDailyProgress] = useState<DailyProgress | null>(null)
  const [streakInfo, setStreakInfo] = useState<any>(null)
  const [visualizationScript, setVisualizationScript] = useState<VisualizationScript | null>(null)
  const [personalizedAffirmations, setPersonalizedAffirmations] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProgressData()
  }, [])

  const loadProgressData = async () => {
    try {
      const [progress, streak, visualization, keithAffirmations] = await Promise.all([
        coachingAPI.getDailyProgress(),
        coachingAPI.getStreakInfo(),
        coachingAPI.getVisualizationScript(),
        coachingAPI.getPersonalizedAffirmations()
      ])
      
      setDailyProgress(progress)
      setStreakInfo(streak)
      setVisualizationScript(visualization)
      setPersonalizedAffirmations(keithAffirmations.affirmations)
      setCompletedExercises(progress.exercises_completed)
      setLoading(false)
    } catch (error) {
      console.error('Failed to load progress data:', error)
      setLoading(false)
    }
  }

  const markComplete = async (id: string) => {
    if (!completedExercises.includes(id)) {
      setCompletedExercises([...completedExercises, id])
      
      // Record completion with API
      try {
        await coachingAPI.markExerciseComplete(id, 120) // 2 minutes default
        // Reload progress to get updated data
        loadProgressData()
      } catch (error) {
        console.error('Failed to record exercise completion:', error)
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mr-2" />
            <span>Loading anxiety coaching...</span>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-balance">Anxiety Coaching</h1>
          <p className="mt-2 text-muted-foreground text-pretty">
            Learn techniques to manage interview anxiety and build lasting confidence.
          </p>
        </div>

        {/* Progress */}
        <div className="grid gap-4 md:grid-cols-2 mb-8">
          <Card className="border-success/20 bg-success/5">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Exercises Today</p>
                <p className="text-2xl font-bold">
                  {dailyProgress?.exercises_completed?.length || 0} / {techniques.length}
                </p>
              </div>
              <div className="flex gap-2">
                {techniques.map((technique) => (
                  <div
                    key={technique.id}
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      dailyProgress?.exercises_completed?.includes(technique.id) ? "bg-success text-success-foreground" : "bg-muted"
                    }`}
                  >
                    {dailyProgress?.exercises_completed?.includes(technique.id) ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <technique.icon className="h-5 w-5" />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Current Streak</p>
                <p className="text-2xl font-bold">{streakInfo?.current_streak || 0} days</p>
                <p className="text-xs text-muted-foreground">
                  {dailyProgress?.total_time_minutes || 0} minutes today
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary" />
            </CardContent>
          </Card>
        </div>

        {/* Techniques Grid */}
        {!selectedTechnique ? (
          <div className="grid gap-4 md:grid-cols-2">
            {techniques.map((technique) => {
              const Icon = technique.icon
              return (
                <Card
                  key={technique.id}
                  className="cursor-pointer transition-all hover:border-primary hover:shadow-md"
                  onClick={() => setSelectedTechnique(technique.id)}
                >
                  <CardHeader>
                    <div className="mb-2 flex items-center justify-between">
                      <Icon className={`h-8 w-8 ${technique.color}`} />
                      {completedExercises.includes(technique.id) && (
                        <Badge variant="outline" className="border-success/30 bg-success/5 text-success">
                          <CheckCircle2 className="mr-1 h-3 w-3" />
                          Completed
                        </Badge>
                      )}
                    </div>
                    <CardTitle>{technique.title}</CardTitle>
                    <CardDescription>{technique.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full gap-2">
                      <Play className="h-4 w-4" />
                      Start Exercise
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <div className="space-y-6">
            <Button variant="outline" onClick={() => setSelectedTechnique(null)} className="bg-transparent">
              ← Back to Techniques
            </Button>

            {selectedTechnique === "breathing" && <BreathingExercise onComplete={() => markComplete("breathing")} />}

            {selectedTechnique === "visualization" && visualizationScript && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-6 w-6 text-primary" />
                    {visualizationScript.title}
                  </CardTitle>
                  <CardDescription>
                    {visualizationScript.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {visualizationScript.steps.map((item) => (
                    <div key={item.step} className="flex gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
                        {item.step}
                      </div>
                      <div className="flex-1">
                        <h3 className="mb-1 font-semibold">{item.title}</h3>
                        <p className="text-sm text-muted-foreground">{item.script}</p>
                        <p className="text-xs text-muted-foreground mt-1">Duration: {item.duration}s</p>
                      </div>
                    </div>
                  ))}

                  <Card className="border-accent/20 bg-accent/5">
                    <CardContent className="p-4">
                      <p className="text-sm">
                        <strong>Pro Tip:</strong> Practice this visualization daily in the week leading up to your
                        interview. The more you visualize success, the more natural it will feel in the actual
                        interview. Total duration: {visualizationScript.total_duration} seconds.
                      </p>
                    </CardContent>
                  </Card>

                  <Button onClick={() => markComplete("visualization")} className="w-full">
                    Mark as Complete
                  </Button>
                </CardContent>
              </Card>
            )}

            {selectedTechnique === "affirmations" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-6 w-6 text-accent" />
                    Keith's Personalized Affirmations
                  </CardTitle>
                  <CardDescription>
                    Affirmations based on your hackathon victories and technical achievements
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    {personalizedAffirmations.map((affirmation, i) => (
                      <Card key={i} className="border-accent/20 bg-accent/5">
                        <CardContent className="p-4">
                          <p className="text-center font-medium">{affirmation}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <Card className="border-primary/20 bg-primary/5">
                    <CardContent className="p-4">
                      <p className="text-sm">
                        <strong>How to Use:</strong> Read each affirmation slowly and with intention. Say them out loud
                        if possible. These are personalized based on your hackathon wins and technical expertise.
                        Practice these daily, especially before interviews.
                      </p>
                    </CardContent>
                  </Card>

                  <Button onClick={() => markComplete("affirmations")} className="w-full">
                    Mark as Complete
                  </Button>
                </CardContent>
              </Card>
            )}

            {selectedTechnique === "tips" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-6 w-6 text-warning" />
                    Quick Tips for Managing Anxiety
                  </CardTitle>
                  <CardDescription>Practical strategies you can use before and during interviews</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {quickTips.map((section) => (
                    <div key={section.category}>
                      <h3 className="mb-3 font-semibold">{section.category}</h3>
                      <ul className="space-y-2">
                        {section.tips.map((tip, i) => (
                          <li key={i} className="flex gap-2 text-sm">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}

                  <Card className="border-success/20 bg-success/5">
                    <CardContent className="p-4">
                      <p className="text-sm">
                        <strong>Remember:</strong> Interview anxiety is completely normal. Even experienced
                        professionals feel nervous. The key is learning to manage it, not eliminate it. Some nervousness
                        can actually help you stay alert and perform better!
                      </p>
                    </CardContent>
                  </Card>

                  <Button onClick={() => markComplete("tips")} className="w-full">
                    Mark as Complete
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
