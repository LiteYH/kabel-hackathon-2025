from enum import Enum
from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class FeedbackType(str, Enum):
    """Types of feedback provided by the AI system"""
    TECHNICAL_ACCURACY = "technical_accuracy"
    STRUCTURE_CLARITY = "structure_clarity"
    COMPLETENESS = "completeness"
    COMMUNICATION = "communication"
    OVERALL = "overall"

class ScoreLevel(str, Enum):
    """Score levels for feedback categories"""
    EXCELLENT = "excellent"      # 9-10
    GOOD = "good"               # 7-8
    AVERAGE = "average"         # 5-6
    NEEDS_IMPROVEMENT = "needs_improvement"  # 3-4
    POOR = "poor"              # 1-2

class AnswerAttempt(BaseModel):
    """Model for a single answer attempt by the user"""
    id: str
    question_id: str
    user_id: str = "keith"  # Default user
    user_answer: str = Field(..., description="The user's complete answer text")
    submitted_at: datetime = Field(default_factory=datetime.now)
    time_taken_seconds: int = Field(..., description="Time spent answering in seconds")
    attempt_number: int = Field(default=1, description="Which attempt this is (1st, 2nd, etc.)")
    session_id: Optional[str] = None

class FeedbackPoint(BaseModel):
    """Individual feedback point with score and explanation"""
    category: FeedbackType
    score: float = Field(..., ge=0, le=5, description="Score from 0-5")
    score_level: ScoreLevel
    feedback_text: str = Field(..., description="Detailed feedback explanation")
    suggestions: List[str] = Field(default_factory=list, description="Specific improvement suggestions")

class AIFeedback(BaseModel):
    """Comprehensive AI feedback for an answer attempt"""
    attempt_id: str
    overall_score: float = Field(..., ge=0, le=5, description="Overall score from 0-5")
    overall_level: ScoreLevel
    
    # Detailed scoring breakdown
    technical_accuracy: FeedbackPoint
    structure_clarity: FeedbackPoint  
    completeness: FeedbackPoint
    communication: FeedbackPoint
    
    # Key insights
    strengths: List[str] = Field(default_factory=list, description="What the user did well")
    missing_key_points: List[str] = Field(default_factory=list, description="Important points not covered")
    improvement_priorities: List[str] = Field(default_factory=list, description="Top 3 areas to focus on")
    
    # AI analysis
    overall_assessment: str = Field(..., description="Overall narrative assessment")
    recommended_next_steps: List[str] = Field(default_factory=list, description="Specific next actions")
    
    # Metadata
    generated_at: datetime = Field(default_factory=datetime.now)
    ai_model_version: str = Field(default="gpt-4", description="AI model used for feedback")
    processing_time_ms: Optional[int] = None

class PracticeSession(BaseModel):
    """Complete practice session with multiple attempts"""
    session_id: str
    user_id: str = "keith"
    question_id: str
    question_prompt: str  # Store for reference
    
    # Session tracking
    started_at: datetime = Field(default_factory=datetime.now)
    completed_at: Optional[datetime] = None
    total_time_seconds: int = 0
    
    # Attempts and feedback
    attempts: List[AnswerAttempt] = Field(default_factory=list)
    feedback_history: List[AIFeedback] = Field(default_factory=list)
    
    # Session outcomes
    best_attempt: Optional[AnswerAttempt] = None
    best_feedback: Optional[AIFeedback] = None
    improvement_trajectory: List[int] = Field(default_factory=list, description="Score progression across attempts")
    
    # Session metadata
    session_completed: bool = False
    final_notes: Optional[str] = None

class FeedbackSummary(BaseModel):
    """Summary statistics for user's feedback history"""
    user_id: str
    total_sessions: int
    total_attempts: int
    average_score: float
    
    # Progress tracking
    score_trend: List[float] = Field(default_factory=list, description="Average scores over time")
    strongest_areas: List[str] = Field(default_factory=list)
    improvement_areas: List[str] = Field(default_factory=list)
    
    # CS field performance
    field_performance: Dict[str, float] = Field(default_factory=dict, description="Average scores by CS field")
    
    # Recent activity
    last_session_date: Optional[datetime] = None
    sessions_this_week: int = 0
    current_streak: int = 0

class FeedbackRequest(BaseModel):
    """Request model for getting AI feedback"""
    question_id: str
    user_answer: str
    time_taken_seconds: int
    session_id: Optional[str] = None
    attempt_number: int = 1
    context: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Additional context for AI")

class FeedbackResponse(BaseModel):
    """Response model for feedback API"""
    success: bool
    attempt_id: str
    feedback: AIFeedback
    session_updated: bool = False
    message: Optional[str] = None

class SessionHistory(BaseModel):
    """Complete session history for display in Recent Practice Sessions"""
    session_id: str
    user_id: str = "keith"
    question_id: str
    question_prompt: str
    question_category: str  # CS field
    difficulty: str
    
    # Session timeline
    started_at: datetime
    completed_at: Optional[datetime] = None
    duration_minutes: int
    
    # Performance metrics
    attempts_count: int
    best_score: float = Field(..., ge=0, le=5, description="Best score achieved (0-5 scale)")
    final_score: float = Field(..., ge=0, le=5, description="Final score achieved (0-5 scale)")
    improvement: float = Field(description="Score improvement from first to last attempt")
    
    # Session outcomes
    status: str = Field(default="completed", description="completed, in_progress, abandoned")
    user_answer: str = Field(..., description="Final/best answer from the session")
    ai_feedback_summary: str = Field(..., description="Key takeaway from AI feedback")
    
    # Quick stats
    time_per_attempt_avg: float
    retry_count: int
    key_improvements: List[str] = Field(default_factory=list)

class UserProgress(BaseModel):
    """User's overall progress and statistics"""
    user_id: str = "keith"
    
    # Overall stats
    total_sessions: int = 0
    total_practice_time_hours: float = 0.0
    total_attempts: int = 0
    average_score: float = 0.0
    
    # Recent activity
    sessions_this_week: int = 0
    sessions_this_month: int = 0
    last_session_date: Optional[datetime] = None
    current_streak_days: int = 0
    longest_streak_days: int = 0
    
    # Performance trends
    score_progression: List[float] = Field(default_factory=list, description="Daily average scores")
    weekly_session_count: List[int] = Field(default_factory=list, description="Sessions per week")
    
    # CS field breakdown
    field_stats: Dict[str, Dict[str, Any]] = Field(default_factory=dict, description="Stats by CS field")
    favorite_categories: List[str] = Field(default_factory=list)
    
    # Improvement areas
    strongest_skills: List[str] = Field(default_factory=list)
    improvement_focus: List[str] = Field(default_factory=list)
    
    # Goals and achievements
    weekly_goal: int = Field(default=5, description="Target sessions per week")
    achievements: List[str] = Field(default_factory=list)
    
    updated_at: datetime = Field(default_factory=datetime.now)