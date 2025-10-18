// Video Uploader Component with drag-and-drop support
"use client"

import { useCallback, useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  Upload,
  File,
  X,
  RotateCcw,
  FileVideo,
  AlertCircle,
} from "lucide-react"
import { useVideoUpload } from "@/lib/hooks/useVideoUpload"
import { ErrorModal } from "./ErrorModal"
import { AnalysisResults } from "./AnalysisResults"

interface VideoUploaderProps {
  userId: string
  onAnalysisComplete?: () => void
}

const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB
const ALLOWED_TYPES = ["video/mp4", "video/webm", "video/quicktime", "video/x-matroska"]

export function VideoUploader({ userId, onAnalysisComplete }: VideoUploaderProps) {
  const {
    isUploading,
    progress: uploadProgress,
    error: uploadError,
    result: analysisResult,
    uploadDirect,
    reset: resetUpload,
  } = useVideoUpload()

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [errorModalOpen, setErrorModalOpen] = useState(false)
  const [currentError, setCurrentError] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoPreviewRef = useRef<HTMLVideoElement>(null)

  // Validate file
  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return "Please upload a valid video file (MP4, WebM, MOV, or MKV)"
    }
    if (file.size > MAX_FILE_SIZE) {
      return `File size must be less than ${MAX_FILE_SIZE / (1024 * 1024)}MB`
    }
    return null
  }

  // Handle file selection
  const handleFileSelect = useCallback((file: File) => {
    const error = validateFile(file)
    if (error) {
      setCurrentError(error)
      setErrorModalOpen(true)
      return
    }

    setSelectedFile(file)

    // Create preview URL
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
  }, [])

  // Handle drag events
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)

      const files = Array.from(e.dataTransfer.files)
      if (files.length > 0) {
        handleFileSelect(files[0])
      }
    },
    [handleFileSelect]
  )

  // Handle file input change
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  // Handle upload
  const handleUpload = async () => {
    if (!selectedFile) return

    const analysisPrompt =
      "Analyze this interview video. Provide feedback on presentation skills, body language, clarity, and professional demeanor. Give specific actionable suggestions for improvement."

    try {
      await uploadDirect(selectedFile, userId, analysisPrompt)
      
      if (onAnalysisComplete) {
        onAnalysisComplete()
      }
    } catch (error) {
      // Error is already handled by useVideoUpload hook
      console.error("Upload failed:", error)
    }
  }

  // Handle reset
  const handleReset = () => {
    setSelectedFile(null)
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl(null)
    }
    resetUpload()
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  // Handle error retry
  const handleRetry = () => {
    setErrorModalOpen(false)
    setCurrentError(null)
    if (uploadError) {
      handleUpload()
    }
  }

  // Show upload error in modal
  if (uploadError && !errorModalOpen) {
    setCurrentError(uploadError)
    setErrorModalOpen(true)
  }

  // Show analysis results
  if (analysisResult) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Analysis Results</h2>
          <Button onClick={handleReset} variant="outline">
            <RotateCcw className="mr-2 h-4 w-4" />
            Upload Another Video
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
        title="Upload Error"
        message={currentError || "An error occurred"}
        onRetry={uploadError ? handleRetry : undefined}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_TYPES.join(",")}
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Your Video</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!selectedFile && (
            <div
              onDragEnter={handleDragEnter}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`
                relative border-2 border-dashed rounded-lg p-12
                transition-colors cursor-pointer
                ${
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-muted-foreground/25 hover:border-primary/50"
                }
              `}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="flex flex-col items-center justify-center text-center space-y-4">
                <div
                  className={`
                  rounded-full p-6 
                  ${isDragging ? "bg-primary/10" : "bg-muted"}
                `}
                >
                  <Upload
                    className={`h-12 w-12 ${
                      isDragging ? "text-primary" : "text-muted-foreground"
                    }`}
                  />
                </div>
                <div>
                  <p className="text-lg font-medium mb-2">
                    {isDragging ? "Drop your video here" : "Drag and drop your video"}
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    or click to browse files
                  </p>
                  <Badge variant="secondary">
                    MP4, WebM, MOV, MKV (max 50MB)
                  </Badge>
                </div>
              </div>
            </div>
          )}

          {/* File Preview */}
          {selectedFile && previewUrl && (
            <div className="space-y-4">
              {/* Video Preview */}
              <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
                <video
                  ref={videoPreviewRef}
                  src={previewUrl}
                  controls
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>

              {/* File Info */}
              <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <FileVideo className="h-8 w-8 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{selectedFile.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                {!isUploading && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleReset}
                    className="flex-shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>

              {/* Upload Button */}
              {!isUploading && (
                <Button onClick={handleUpload} size="lg" className="w-full">
                  <Upload className="mr-2 h-5 w-5" />
                  Upload & Analyze
                </Button>
              )}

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
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Upload Guidelines</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <File className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <span>Supported formats: MP4, WebM, MOV, MKV</span>
            </li>
            <li className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <span>Maximum file size: 50MB</span>
            </li>
            <li className="flex items-start gap-2">
              <FileVideo className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <span>Best quality: 720p or 1080p resolution</span>
            </li>
            <li className="flex items-start gap-2">
              <Upload className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <span>Upload takes a few seconds, analysis may take 30-60 seconds</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
