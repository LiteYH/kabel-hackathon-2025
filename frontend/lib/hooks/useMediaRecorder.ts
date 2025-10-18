// Custom hook for managing MediaRecorder API
"use client"

import { useState, useRef, useCallback, useEffect } from "react"

const MAX_RECORDING_DURATION = 5 * 60 * 1000 // 5 minutes in milliseconds
const WARNING_THRESHOLD = 4.5 * 60 * 1000 // 4.5 minutes

interface UseMediaRecorderResult {
  isRecording: boolean
  isPaused: boolean
  recordedBlob: Blob | null
  duration: number
  error: string | null
  mediaStream: MediaStream | null
  previewUrl: string | null
  isNearLimit: boolean
  startRecording: () => Promise<void>
  stopRecording: () => void
  pauseRecording: () => void
  resumeRecording: () => void
  resetRecording: () => void
}

export function useMediaRecorder(): UseMediaRecorderResult {
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isNearLimit, setIsNearLimit] = useState(false)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number>(0)
  const pausedTimeRef = useRef<number>(0)

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop())
      }
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [mediaStream, previewUrl])

  const startRecording = useCallback(async () => {
    try {
      setError(null)
      chunksRef.current = []

      // Request media permissions
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: true,
      })

      setMediaStream(stream)

      // Determine best mime type
      let mimeType = "video/webm;codecs=vp9"
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = "video/webm;codecs=vp8"
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = "video/webm"
      }

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 2500000, // 2.5 Mbps
      })

      mediaRecorderRef.current = mediaRecorder

      // Collect recorded data
      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      // Handle recording stop
      mediaRecorder.onstop = () => {
        // Create blob with base mime type (without codecs) for better compatibility
        const baseMimeType = mimeType.split(';')[0]
        const blob = new Blob(chunksRef.current, { type: baseMimeType })
        setRecordedBlob(blob)
        
        // Create preview URL
        const url = URL.createObjectURL(blob)
        setPreviewUrl(url)

        // Stop all tracks
        stream.getTracks().forEach((track) => track.stop())
        setMediaStream(null)
      }

      // Handle errors
      mediaRecorder.onerror = (event) => {
        console.error("MediaRecorder error:", event)
        setError("Recording error occurred")
        stopRecording()
      }

      // Start recording
      mediaRecorder.start(1000) // Collect data every second
      setIsRecording(true)
      setIsPaused(false)
      startTimeRef.current = Date.now()
      pausedTimeRef.current = 0 // Reset paused time tracker

      // Start timer
      timerRef.current = setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current
        setDuration(elapsed)

        // Check if near limit
        if (elapsed >= WARNING_THRESHOLD && elapsed < MAX_RECORDING_DURATION) {
          setIsNearLimit(true)
        }

        // Auto-stop at max duration
        if (elapsed >= MAX_RECORDING_DURATION) {
          stopRecording()
        }
      }, 100)
    } catch (err) {
      console.error("Error accessing media devices:", err)
      if (err instanceof Error) {
        if (err.name === "NotAllowedError") {
          setError("Camera/microphone permission denied. Please allow access and try again.")
        } else if (err.name === "NotFoundError") {
          setError("No camera or microphone found. Please connect a device and try again.")
        } else {
          setError(`Failed to start recording: ${err.message}`)
        }
      } else {
        setError("Failed to start recording")
      }
    }
  }, [])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      setIsPaused(false)
      setIsNearLimit(false)

      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [isRecording])

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording && !isPaused) {
      mediaRecorderRef.current.pause()
      setIsPaused(true)
      // Store the current elapsed time when pausing
      pausedTimeRef.current = Date.now() - startTimeRef.current
    }
  }, [isRecording, isPaused])

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording && isPaused) {
      mediaRecorderRef.current.resume()
      setIsPaused(false)
      // Adjust start time to continue from where we paused
      startTimeRef.current = Date.now() - pausedTimeRef.current
    }
  }, [isRecording, isPaused])

  const resetRecording = useCallback(() => {
    if (isRecording) {
      stopRecording()
    }

    setRecordedBlob(null)
    setDuration(0)
    setError(null)
    setIsNearLimit(false)
    chunksRef.current = []
    startTimeRef.current = 0
    pausedTimeRef.current = 0

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl(null)
    }

    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop())
      setMediaStream(null)
    }
  }, [isRecording, stopRecording, mediaStream, previewUrl])

  return {
    isRecording,
    isPaused,
    recordedBlob,
    duration,
    error,
    mediaStream,
    previewUrl,
    isNearLimit,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    resetRecording,
  }
}
