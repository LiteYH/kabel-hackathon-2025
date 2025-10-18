"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Video, Upload } from "lucide-react"
import { VideoRecorder } from "@/components/video/VideoRecorder"
import { VideoUploader } from "@/components/video/VideoUploader"

type ViewMode = "select" | "record" | "upload"

export default function ShowcasePage() {
  const [viewMode, setViewMode] = useState<ViewMode>("select")
  const userId = "user_123"

  const handleAnalysisComplete = () => {
    console.log("Analysis complete!")
  }

  const handleBackToSelect = () => {
    setViewMode("select")
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-balance">Showcase Me</h1>
          <p className="mt-2 text-muted-foreground text-pretty">
            Create compelling elevator pitches and get AI-powered feedback to stand out to employers.
          </p>
        </div>

        {/* Selection View */}
        {viewMode === "select" && (
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer" onClick={() => setViewMode("record")}>
              <CardHeader>
                <Video className="mb-2 h-10 w-10 text-primary" />
                <CardTitle>Record New Pitch</CardTitle>
                <CardDescription>
                  Record a video pitch directly from your camera and get instant AI feedback
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">
                  <Video className="mr-2 h-4 w-4" />
                  Start Recording
                </Button>
              </CardContent>
            </Card>

            <Card className="border-accent/20 bg-accent/5 hover:bg-accent/10 transition-colors cursor-pointer" onClick={() => setViewMode("upload")}>
              <CardHeader>
                <Upload className="mb-2 h-10 w-10 text-accent" />
                <CardTitle>Upload Video</CardTitle>
                <CardDescription>
                  Upload a pre-recorded video pitch and receive detailed analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline">
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Video
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Recording View */}
        {viewMode === "record" && (
          <div className="space-y-4">
            <Button variant="outline" onClick={handleBackToSelect}>
              ← Back to Options
            </Button>
            <VideoRecorder userId={userId} onAnalysisComplete={handleAnalysisComplete} />
          </div>
        )}

        {/* Upload View */}
        {viewMode === "upload" && (
          <div className="space-y-4">
            <Button variant="outline" onClick={handleBackToSelect}>
              ← Back to Options
            </Button>
            <VideoUploader userId={userId} onAnalysisComplete={handleAnalysisComplete} />
          </div>
        )}
      </main>
    </div>
  )
}
