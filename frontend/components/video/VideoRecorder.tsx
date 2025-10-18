// Video Recorder Component with camera preview and recording
"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  Video,
  Square,
  Play,
  Pause,
  RotateCcw,
  Upload,
  Clock,
  AlertCircle,
} from "lucide-react"
import { useMediaRecorder } from "@/lib/hooks/useMediaRecorder"
import { useVideoUpload } from "@/lib/hooks/useVideoUpload"
import { startRecordingSession } from "@/lib/api/showcase"
import { ErrorModal } from "./ErrorModal"
import { AnalysisResults } from "./AnalysisResults"

interface VideoRecorderProps {
  userId: string
  onAnalysisComplete?: () => void
}

export function VideoRecorder({ userId, onAnalysisComplete }: VideoRecorderProps) {
  const {
    isRecording,
    isPaused,
    recordedBlob,
    duration,
    error: recordingError,
    mediaStream,
    previewUrl,
    isNearLimit,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    resetRecording,
  } = useMediaRecorder()

  const {
    isUploading,
    progress: uploadProgress,
    error: uploadError,
    result: analysisResult,
    uploadWithSession,
    reset: resetUpload,
  } = useVideoUpload()

  const [sessionId, setSessionId] = useState<string | null>(null)
  const [errorModalOpen, setErrorModalOpen] = useState(false)
  const [currentError, setCurrentError] = useState<string | null>(null)

  const liveVideoRef = useRef<HTMLVideoElement>(null)
  const recordedVideoRef = useRef<HTMLVideoElement>(null)

  // Setup live video preview
  useEffect(() => {
    if (liveVideoRef.current && mediaStream) {
      liveVideoRef.current.srcObject = mediaStream
    }
  }, [mediaStream])

  // Handle errors
  useEffect(() => {
    if (recordingError || uploadError) {
      setCurrentError(recordingError || uploadError)
      setErrorModalOpen(true)
    }
  }, [recordingError, uploadError])

  // Format duration display
  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${minutes}:${seconds.toString().padStart(2, "0")}`
  }

  const handleStartRecording = async () => {
    try {
      // Create session first
      const session = await startRecordingSession(userId, "video")
      setSessionId(session.session_id)
      
      // Then start recording
      await startRecording()
    } catch (error) {
      setCurrentError(
        error instanceof Error ? error.message : "Failed to start session"
      )
      setErrorModalOpen(true)
    }
  }

  const handleUpload = async () => {
    if (!recordedBlob || !sessionId) return

    const filename = `recording-${Date.now()}.webm`
    const analysisPrompt =
      "Analyze this interview video. Provide feedback on presentation skills, body language, clarity, and professional demeanor. Give specific actionable suggestions for improvement."

    await uploadWithSession(sessionId, recordedBlob, filename, analysisPrompt)
    
    if (onAnalysisComplete) {
      onAnalysisComplete()
    }
  }

  const handleReset = () => {
    resetRecording()
    resetUpload()
    setSessionId(null)
  }

  const handleRetry = () => {
    setErrorModalOpen(false)
    setCurrentError(null)
    handleReset()
  }

  // Show analysis results
  if (analysisResult) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Analysis Results</h2>
          <Button onClick={handleReset} variant="outline">
            <RotateCcw className="mr-2 h-4 w-4" />
            Record Again
          </Button>
        </div>

        <AnalysisResults
          analysis={analysisResult.analysis || "No analysis available"}
          suggestions={analysisResult.suggestions}
          structuredAnalysis={analysisResult.structured_analysis}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <ErrorModal
        isOpen={errorModalOpen}
        onClose={() => setErrorModalOpen(false)}
        title="Recording Error"
        message={currentError || "An error occurred"}
        onRetry={handleRetry}
      />

      {/* Recording Status Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Record Your Video</CardTitle>
            {isRecording && (
              <Badge variant={isNearLimit ? "destructive" : "default"}>
                <Clock className="mr-1 h-3 w-3" />
                {formatTime(duration)} / 5:00
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Video Preview */}
          <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
            {mediaStream && !recordedBlob && (
              <>
                <video
                  ref={liveVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
                {isRecording && (
                  <div className="absolute top-4 left-4">
                    <Badge variant="destructive" className="animate-pulse">
                      <span className="h-2 w-2 rounded-full bg-white mr-2" />
                      REC
                    </Badge>
                  </div>
                )}
              </>
            )}

            {recordedBlob && previewUrl && (
              <video
                ref={recordedVideoRef}
                src={previewUrl}
                controls
                playsInline
                className="w-full h-full object-cover"
              />
            )}

            {!mediaStream && !recordedBlob && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center space-y-2">
                  <Video className="h-12 w-12 mx-auto text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Click start to begin recording
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Warning for time limit */}
          {isNearLimit && (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle className="h-4 w-4" />
              <span>Recording will auto-stop at 5 minutes</span>
            </div>
          )}

          {/* Controls */}
          <div className="flex gap-2 justify-center">
            {!isRecording && !recordedBlob && (
              <Button onClick={handleStartRecording} size="lg">
                <Video className="mr-2 h-5 w-5" />
                Start Recording
              </Button>
            )}

            {isRecording && !isPaused && (
              <>
                <Button onClick={pauseRecording} variant="outline" size="lg">
                  <Pause className="mr-2 h-5 w-5" />
                  Pause
                </Button>
                <Button onClick={stopRecording} variant="destructive" size="lg">
                  <Square className="mr-2 h-5 w-5" />
                  Stop
                </Button>
              </>
            )}

            {isRecording && isPaused && (
              <>
                <Button onClick={resumeRecording} size="lg">
                  <Play className="mr-2 h-5 w-5" />
                  Resume
                </Button>
                <Button onClick={stopRecording} variant="destructive" size="lg">
                  <Square className="mr-2 h-5 w-5" />
                  Stop
                </Button>
              </>
            )}

            {recordedBlob && !isUploading && (
              <>
                <Button onClick={handleReset} variant="outline" size="lg">
                  <RotateCcw className="mr-2 h-5 w-5" />
                  Re-record
                </Button>
                <Button onClick={handleUpload} size="lg">
                  <Upload className="mr-2 h-5 w-5" />
                  Upload & Analyze
                </Button>
              </>
            )}
          </div>

          {/* Upload Progress */}
          {isUploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Uploading and analyzing...</span>
                <span>{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tips Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recording Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Ensure good lighting and clear audio</li>
            <li>• Look at the camera when speaking</li>
            <li>• Maximum recording time: 5 minutes</li>
            <li>• You can pause and resume recording</li>
            <li>• Review your video before uploading</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
