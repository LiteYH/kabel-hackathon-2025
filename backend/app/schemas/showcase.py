from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List

class RecordingSessionCreate(BaseModel):
    user_id: str
    recording_type: str  # "video", "audio", "screen"

class RecordingSession(BaseModel):
    session_id: str
    user_id: str
    recording_type: str
    status: str  # "started", "uploaded", "analyzing", "completed", "failed"
    created_at: datetime
    file_url: Optional[str] = None
    analysis: Optional[str] = None

class VideoUploadRequest(BaseModel):
    user_id: str
    analysis_prompt: Optional[str] = "Analyze this video for interview performance and provide detailed feedback"

# Structured Analysis Models
class Suggestion(BaseModel):
    category: str = Field(description="Category of the suggestion (e.g., 'Enthusiasm and Energy', 'Vocal Delivery')")
    title: str = Field(description="Brief title of the suggestion")
    description: str = Field(description="Detailed actionable description")

class AreaForImprovement(BaseModel):
    area: str = Field(description="Name of the area needing improvement")
    description: str = Field(description="Brief explanation of why this needs improvement")

class Strength(BaseModel):
    aspect: str = Field(description="Strength aspect name")
    description: str = Field(description="Description of what was done well")

class StructuredVideoAnalysis(BaseModel):
    summary: str = Field(description="Brief 2-3 sentence overview of the video content and performance")
    strengths: List[Strength] = Field(description="List of things done well in the video")
    areas_for_improvement: List[AreaForImprovement] = Field(description="List of areas that need work")
    actionable_suggestions: List[Suggestion] = Field(description="Detailed, actionable suggestions grouped by category")
    overall_score: Optional[int] = Field(default=None, description="Overall performance score out of 10", ge=1, le=10)

class VideoAnalysisResponse(BaseModel):
    session_id: str
    status: str
    analysis: Optional[str] = None  # Keep for backward compatibility
    suggestions: Optional[List[str]] = None  # Keep for backward compatibility
    structured_analysis: Optional[StructuredVideoAnalysis] = None  # New structured format
    message: str
