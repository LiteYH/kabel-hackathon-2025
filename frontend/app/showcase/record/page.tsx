"use client"

import { Navigation } from "@/components/navigation"
import { VideoRecorder } from "@/components/video/VideoRecorder"

export default function RecordPitchPage() {
  const userId = "user_123"

  const handleAnalysisComplete = () => {
    console.log("Analysis complete!")
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-balance">Record Your Pitch</h1>
          <p className="mt-2 text-muted-foreground text-pretty">
            Create a compelling video pitch. We will analyze your delivery and provide AI-powered feedback.
          </p>
        </div>
        <VideoRecorder userId={userId} onAnalysisComplete={handleAnalysisComplete} />
      </main>
    </div>
  )
}
