from fastapi import APIRouter, HTTPException
from typing import List, Optional
from uuid import uuid4
from datetime import datetime

from ..models.coaching_models import (
    Exercise, ExerciseSession, DailyProgress, 
    ExerciseType, BreathingTechnique, BreathingPattern,
    VisualizationScript
)
from ..services.coaching_service import CoachingService

router = APIRouter(prefix="/coaching", tags=["anxiety-coaching"])

# Initialize the coaching service
coaching_service = CoachingService()

@router.get("/exercises", response_model=List[Exercise])
async def get_all_exercises():
    """Get list of available anxiety coaching exercises"""
    try:
        exercises = coaching_service.get_all_exercises()
        return exercises
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching exercises: {str(e)}")

@router.get("/exercises/{exercise_type}")
async def get_exercise_details(exercise_type: ExerciseType):
    """Get specific exercise content and instructions"""
    try:
        exercises = coaching_service.get_all_exercises()
        exercise = next((ex for ex in exercises if ex.type == exercise_type), None)
        
        if not exercise:
            raise HTTPException(status_code=404, detail=f"Exercise type '{exercise_type}' not found")
        
        return exercise
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching exercise details: {str(e)}")

@router.get("/breathing/techniques")
async def get_breathing_techniques():
    """Get list of all available breathing techniques"""
    try:
        techniques = coaching_service.breathing_service.get_all_breathing_techniques()
        return {"techniques": techniques}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching breathing techniques: {str(e)}")

@router.get("/breathing/{technique}", response_model=BreathingPattern)
async def get_breathing_pattern(technique: BreathingTechnique):
    """Get breathing pattern for frontend animation"""
    try:
        pattern = coaching_service.breathing_service.get_breathing_pattern(technique)
        return pattern
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching breathing pattern: {str(e)}")

@router.get("/visualization/script", response_model=VisualizationScript)
async def get_visualization_script():
    """Get guided visualization script with Keith-specific success scenarios"""
    try:
        script = coaching_service.visualization_service.get_visualization_script()
        return script
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching visualization script: {str(e)}")

@router.get("/affirmations/personalized")
async def get_keith_affirmations():
    """Get Keith's personalized affirmations based on achievements"""
    try:
        affirmations = coaching_service.affirmation_service.get_keith_affirmations()
        return {"affirmations": affirmations, "personalized": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching personalized affirmations: {str(e)}")

@router.get("/affirmations/general")
async def get_general_affirmations():
    """Get general confidence-building affirmations"""
    try:
        affirmations = coaching_service.affirmation_service.get_general_affirmations()
        return {"affirmations": affirmations, "personalized": False}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching general affirmations: {str(e)}")

@router.post("/sessions")
async def record_exercise_session(session_data: dict):
    """Track completed exercise session"""
    try:
        # Create ExerciseSession from input data
        session = ExerciseSession(
            id=str(uuid4()),
            user_id=session_data.get("user_id", "keith"),  # Default to keith
            exercise_type=ExerciseType(session_data["exercise_type"]),
            technique_used=session_data.get("technique_used"),
            duration_completed=session_data["duration_completed"],
            completed_at=datetime.now(),
            self_reported_anxiety_before=session_data.get("anxiety_before"),
            self_reported_anxiety_after=session_data.get("anxiety_after")
        )
        
        success = coaching_service.record_exercise_session(session)
        
        if success:
            return {"message": "Exercise session recorded successfully", "session_id": session.id}
        else:
            raise HTTPException(status_code=500, detail="Failed to record exercise session")
            
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Invalid input data: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error recording session: {str(e)}")

@router.get("/progress/daily", response_model=DailyProgress)
async def get_daily_progress(date: Optional[str] = None):
    """Get today's exercise completion status (or specified date)"""
    try:
        progress = coaching_service.get_daily_progress(date)
        return progress
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching daily progress: {str(e)}")

@router.get("/progress/streak")
async def get_streak_info():
    """Get current streak and completion statistics"""
    try:
        # Get today's progress to extract streak info
        progress = coaching_service.get_daily_progress()
        
        return {
            "current_streak": progress.streak_days,
            "exercises_today": len(progress.exercises_completed),
            "total_time_today": progress.total_time_minutes,
            "date": progress.date
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching streak info: {str(e)}")

@router.post("/exercises/{exercise_type}/complete")
async def mark_exercise_complete(
    exercise_type: ExerciseType,
    duration: int,
    technique: Optional[str] = None,
    anxiety_before: Optional[int] = None,
    anxiety_after: Optional[int] = None
):
    """Quick endpoint to mark an exercise as complete"""
    try:
        session_data = {
            "exercise_type": exercise_type.value,
            "duration_completed": duration,
            "technique_used": technique,
            "anxiety_before": anxiety_before,
            "anxiety_after": anxiety_after
        }
        
        # Use the existing record_exercise_session endpoint
        result = await record_exercise_session(session_data)
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error marking exercise complete: {str(e)}")