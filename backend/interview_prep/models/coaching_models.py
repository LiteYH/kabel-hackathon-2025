from enum import Enum
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel

class ExerciseType(str, Enum):
    BREATHING = "breathing"
    VISUALIZATION = "visualization" 
    AFFIRMATIONS = "affirmations"
    QUICK_TIPS = "quick_tips"

class BreathingTechnique(str, Enum):
    CYCLIC_SIGH = "cyclic_sigh"      # Exhale-weighted
    FOUR_SEVEN_EIGHT = "4_7_8"       # 4-7-8 pattern

class Exercise(BaseModel):
    id: str
    type: ExerciseType
    title: str
    description: str
    duration_seconds: int
    scientific_rationale: str
    safety_notes: Optional[str] = None

class ExerciseSession(BaseModel):
    id: str
    user_id: str
    exercise_type: ExerciseType
    technique_used: Optional[str] = None  # For breathing exercises
    duration_completed: int
    completed_at: datetime
    self_reported_anxiety_before: Optional[int] = None  # 1-10 scale
    self_reported_anxiety_after: Optional[int] = None   # 1-10 scale

class DailyProgress(BaseModel):
    date: str  # YYYY-MM-DD
    exercises_completed: List[ExerciseType]
    streak_days: int
    total_time_minutes: int

class BreathingPattern(BaseModel):
    technique: BreathingTechnique
    description: str
    steps: List[dict]
    cycles: int
    total_duration: int
    
class VisualizationStep(BaseModel):
    step: int
    duration: int
    title: str
    script: str

class VisualizationScript(BaseModel):
    title: str
    description: str
    total_duration: int
    steps: List[VisualizationStep]