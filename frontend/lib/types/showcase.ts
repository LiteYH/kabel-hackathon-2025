// Type definitions for video recording and analysis

export interface RecordingSession {
  session_id: string
  user_id: string
  recording_type: string
  status: SessionStatus
  created_at: string
  file_url?: string | null
  analysis?: string | null
}

export type SessionStatus = 
  | "started" 
  | "uploaded" 
  | "uploading" 
  | "gemini_uploaded" 
  | "analyzing" 
  | "completed" 
  | "failed" 
  | "cleaned_up"

// Structured Analysis Types
export interface Strength {
  aspect: string
  description: string
}

export interface AreaForImprovement {
  area: string
  description: string
}

export interface Suggestion {
  category: string
  title: string
  description: string
}

export interface StructuredVideoAnalysis {
  summary: string
  strengths: Strength[]
  areas_for_improvement: AreaForImprovement[]
  actionable_suggestions: Suggestion[]
  overall_score?: number
}

export interface VideoAnalysisResponse {
  session_id: string
  status: string
  analysis: string | null
  suggestions: string[] | null
  structured_analysis?: StructuredVideoAnalysis | null
  message: string
}

export interface UploadProgress {
  loaded: number
  total: number
  percentage: number
}

export interface ApiError {
  message: string
  code?: string
  details?: unknown
}

export interface StartRecordingResponse {
  success: boolean
  session_id: string
  status: string
  created_at: string
  message: string
}

export interface SessionStatusResponse {
  session_id: string
  status: SessionStatus
  created_at: string
  has_analysis: boolean
  file_url?: string | null
}

// MediaRecorder types
export interface RecordingState {
  isRecording: boolean
  isPaused: boolean
  recordedBlob: Blob | null
  duration: number
  error: string | null
  mediaStream: MediaStream | null
}

export interface MediaRecorderOptions {
  mimeType?: string
  videoBitsPerSecond?: number
  audioBitsPerSecond?: number
}

// Upload types
export interface UploadState {
  isUploading: boolean
  progress: number
  error: string | null
  result: VideoAnalysisResponse | null
}

