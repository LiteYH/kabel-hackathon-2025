// Custom hook for handling video uploads
"use client"

import { useState, useCallback } from "react"
import {
  uploadRecordedVideo,
  uploadExistingVideo,
  ShowcaseAPIError,
} from "@/lib/api/showcase"
import type { VideoAnalysisResponse } from "@/lib/types/showcase"

interface UseVideoUploadResult {
  isUploading: boolean
  progress: number
  error: string | null
  result: VideoAnalysisResponse | null
  uploadWithSession: (
    sessionId: string,
    videoBlob: Blob,
    filename: string,
    analysisPrompt?: string
  ) => Promise<void>
  uploadDirect: (
    file: File,
    userId: string,
    analysisPrompt?: string
  ) => Promise<void>
  reset: () => void
}

export function useVideoUpload(): UseVideoUploadResult {
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<VideoAnalysisResponse | null>(null)

  const uploadWithSession = useCallback(
    async (
      sessionId: string,
      videoBlob: Blob,
      filename: string,
      analysisPrompt?: string
    ) => {
      try {
        setIsUploading(true)
        setProgress(0)
        setError(null)
        setResult(null)

        console.log("Starting upload with session:", sessionId)
        
        const response = await uploadRecordedVideo(
          sessionId,
          videoBlob,
          filename,
          analysisPrompt,
          (progressValue) => {
            console.log("Upload progress:", progressValue)
            setProgress(progressValue)
          }
        )

        console.log("Upload complete, received response:", response)
        setResult(response)
        setProgress(100)
      } catch (err) {
        console.error("Upload error:", err)
        if (err instanceof ShowcaseAPIError) {
          setError(err.message)
        } else if (err instanceof Error) {
          setError(err.message)
        } else {
          setError("Failed to upload video")
        }
      } finally {
        setIsUploading(false)
      }
    },
    []
  )

  const uploadDirect = useCallback(
    async (file: File, userId: string, analysisPrompt?: string) => {
      try {
        setIsUploading(true)
        setProgress(0)
        setError(null)
        setResult(null)

        const response = await uploadExistingVideo(
          file,
          userId,
          analysisPrompt,
          (progressValue) => {
            setProgress(progressValue)
          }
        )

        setResult(response)
        setProgress(100)
      } catch (err) {
        console.error("Upload error:", err)
        if (err instanceof ShowcaseAPIError) {
          setError(err.message)
        } else if (err instanceof Error) {
          setError(err.message)
        } else {
          setError("Failed to upload video")
        }
      } finally {
        setIsUploading(false)
      }
    },
    []
  )

  const reset = useCallback(() => {
    setIsUploading(false)
    setProgress(0)
    setError(null)
    setResult(null)
  }, [])

  return {
    isUploading,
    progress,
    error,
    result,
    uploadWithSession,
    uploadDirect,
    reset,
  }
}
