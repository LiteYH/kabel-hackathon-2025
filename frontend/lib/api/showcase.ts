// API client for showcase/video recording endpoints

import type {
  StartRecordingResponse,
  VideoAnalysisResponse,
  SessionStatusResponse,
} from "@/lib/types/showcase"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

class ShowcaseAPIError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public details?: unknown
  ) {
    super(message)
    this.name = "ShowcaseAPIError"
  }
}

/**
 * Start a new recording session
 * Use this for on-the-spot recording flow
 */
export async function startRecordingSession(
  userId: string,
  recordingType: string = "video"
): Promise<StartRecordingResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/showcase/recording/start?user_id=${encodeURIComponent(userId)}&recording_type=${encodeURIComponent(recordingType)}`,
      {
        method: "POST",
      }
    )

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new ShowcaseAPIError(
        error.detail || "Failed to start recording session",
        response.status,
        error
      )
    }

    return await response.json()
  } catch (error) {
    if (error instanceof ShowcaseAPIError) throw error
    throw new ShowcaseAPIError(
      error instanceof Error ? error.message : "Network error"
    )
  }
}

/**
 * Upload a recorded video with existing session ID
 * Use this for on-the-spot recording after video is recorded
 */
export async function uploadRecordedVideo(
  sessionId: string,
  videoBlob: Blob,
  filename: string,
  analysisPrompt?: string,
  onProgress?: (progress: number) => void
): Promise<VideoAnalysisResponse> {
  try {
    const formData = new FormData()
    formData.append("file", videoBlob, filename)
    if (analysisPrompt) {
      formData.append("analysis_prompt", analysisPrompt)
    }

    return await uploadWithProgress(
      `${API_BASE_URL}/api/v1/showcase/recording/${sessionId}/upload-and-analyze`,
      formData,
      onProgress
    )
  } catch (error) {
    if (error instanceof ShowcaseAPIError) throw error
    throw new ShowcaseAPIError(
      error instanceof Error ? error.message : "Upload failed"
    )
  }
}

/**
 * Upload a pre-recorded video file directly
 * Use this when user has an existing video file
 */
export async function uploadExistingVideo(
  file: File,
  userId: string,
  analysisPrompt?: string,
  onProgress?: (progress: number) => void
): Promise<VideoAnalysisResponse> {
  try {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("user_id", userId)
    if (analysisPrompt) {
      formData.append("analysis_prompt", analysisPrompt)
    }

    return await uploadWithProgress(
      `${API_BASE_URL}/api/v1/showcase/video/upload-and-analyze`,
      formData,
      onProgress
    )
  } catch (error) {
    if (error instanceof ShowcaseAPIError) throw error
    throw new ShowcaseAPIError(
      error instanceof Error ? error.message : "Upload failed"
    )
  }
}

/**
 * Get status of a recording session
 */
export async function getSessionStatus(
  sessionId: string
): Promise<SessionStatusResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/showcase/recording/${sessionId}/status`
    )

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new ShowcaseAPIError(
        error.detail || "Failed to get session status",
        response.status,
        error
      )
    }

    return await response.json()
  } catch (error) {
    if (error instanceof ShowcaseAPIError) throw error
    throw new ShowcaseAPIError(
      error instanceof Error ? error.message : "Network error"
    )
  }
}

/**
 * Delete a recording session and cleanup files
 */
export async function deleteSession(sessionId: string): Promise<void> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/showcase/recording/${sessionId}`,
      {
        method: "DELETE",
      }
    )

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new ShowcaseAPIError(
        error.detail || "Failed to delete session",
        response.status,
        error
      )
    }
  } catch (error) {
    if (error instanceof ShowcaseAPIError) throw error
    throw new ShowcaseAPIError(
      error instanceof Error ? error.message : "Network error"
    )
  }
}

/**
 * Helper function to upload with progress tracking
 */
async function uploadWithProgress(
  url: string,
  formData: FormData,
  onProgress?: (progress: number) => void
): Promise<VideoAnalysisResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()

    // Track upload progress
    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable && onProgress) {
        const percentage = Math.round((event.loaded / event.total) * 100)
        console.log("XHR Upload progress event:", percentage, "%")
        onProgress(percentage)
      }
    })
    
    // Also track when upload starts
    xhr.upload.addEventListener("loadstart", () => {
      console.log("Upload started")
      if (onProgress) {
        onProgress(0)
      }
    })

    // Handle completion
    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText)
          resolve(response)
        } catch (error) {
          reject(
            new ShowcaseAPIError("Invalid response format", xhr.status)
          )
        }
      } else {
        try {
          const error = JSON.parse(xhr.responseText)
          reject(
            new ShowcaseAPIError(
              error.detail || "Upload failed",
              xhr.status,
              error
            )
          )
        } catch {
          reject(new ShowcaseAPIError("Upload failed", xhr.status))
        }
      }
    })

    // Handle errors
    xhr.addEventListener("error", () => {
      reject(new ShowcaseAPIError("Network error during upload"))
    })

    xhr.addEventListener("abort", () => {
      reject(new ShowcaseAPIError("Upload cancelled"))
    })

    // Send request
    xhr.open("POST", url)
    xhr.send(formData)
  })
}

export { ShowcaseAPIError }
