from fastapi import APIRouter, HTTPException, BackgroundTasks
from typing import List, Optional
from uuid import uuid4

from ..models.feedback_models import (
    FeedbackRequest, FeedbackResponse, PracticeSession, 
    FeedbackSummary, AnswerAttempt, AIFeedback
)
from ..services.feedback_service import FeedbackService
from ..services.question_service import QuestionService

router = APIRouter(prefix="/feedback", tags=["answer-feedback"])

# Initialize services
feedback_service = FeedbackService()
question_service = QuestionService()

@router.post("/sessions", response_model=dict)
async def create_practice_session(question_id: str):
    """Create a new practice session for a specific question"""
    try:
        print(f"🚀 Creating practice session for question: {question_id}")
        
        # Verify question exists
        question = question_service.get_question_by_id(question_id)
        if not question:
            print(f"❌ Question not found: {question_id}")
            raise HTTPException(status_code=404, detail="Question not found")
        
        session_id = feedback_service.create_practice_session(question_id)
        print(f"✅ Created session: {session_id}")
        
        return {
            "success": True,
            "session_id": session_id,
            "question_id": question_id,
            "question_prompt": question.prompt,
            "message": "Practice session created successfully"
        }
        
    except Exception as e:
        print(f"❌ Error creating session: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error creating session: {str(e)}")

@router.get("/sessions/{session_id}", response_model=PracticeSession)
async def get_practice_session(session_id: str):
    """Get practice session details by ID"""
    try:
        session = feedback_service.get_session_by_id(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        return session
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching session: {str(e)}")

@router.post("/submit-answer", response_model=FeedbackResponse)
async def submit_answer_for_feedback(request: FeedbackRequest, background_tasks: BackgroundTasks):
    """Submit an answer and get AI feedback"""
    try:
        print(f"📝 Submitting answer for question: {request.question_id}, session: {request.session_id}")
        
        # Validate request
        if not request.user_answer.strip():
            raise HTTPException(status_code=400, detail="Answer cannot be empty")
        
        if request.time_taken_seconds < 10:
            raise HTTPException(status_code=400, detail="Answer submission too quick - minimum 10 seconds")
        
        # Verify question exists
        question = question_service.get_question_by_id(request.question_id)
        if not question:
            raise HTTPException(status_code=404, detail="Question not found")
        
        # Generate feedback
        response = await feedback_service.generate_feedback(request)
        
        if not response.success:
            raise HTTPException(status_code=500, detail=response.message)
        
        print(f"✅ Answer processed successfully, session_updated: {response.session_updated}")
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error processing answer: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing answer: {str(e)}")

@router.post("/retry-answer", response_model=FeedbackResponse)
async def retry_answer(request: FeedbackRequest):
    """Submit a retry attempt for the same question"""
    try:
        # Ensure this is marked as a retry
        if request.attempt_number <= 1:
            request.attempt_number = 2  # Default to second attempt if not specified
        
        # Generate feedback for retry
        response = await feedback_service.generate_feedback(request)
        
        if not response.success:
            raise HTTPException(status_code=500, detail=response.message)
        
        return response
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing retry: {str(e)}")

@router.get("/hint/{question_id}", response_model=dict)
async def get_question_hint(question_id: str, previous_answer: str = ""):
    """Get AI-powered hint for a specific question"""
    try:
        result = await feedback_service.generate_hint(question_id, previous_answer)
        
        if not result["success"]:
            raise HTTPException(status_code=404, detail=result["message"])
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating hint: {str(e)}")

@router.post("/sessions/{session_id}/complete", response_model=dict)
async def complete_session(session_id: str):
    """Mark a practice session as completed"""
    try:
        success = feedback_service.complete_session(session_id)
        
        if not success:
            raise HTTPException(status_code=404, detail="Session not found or could not be completed")
        
        return {
            "success": True,
            "session_id": session_id,
            "message": "Session marked as completed"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error completing session: {str(e)}")

@router.get("/sessions/{session_id}/progress")
async def get_session_progress(session_id: str):
    """Get progress information for a practice session"""
    try:
        session = feedback_service.get_session_by_id(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        # Calculate progress metrics
        attempt_count = len(session.attempts)
        if attempt_count == 0:
            return {
                "session_id": session_id,
                "attempts": 0,
                "progress": "No attempts yet",
                "improvement": None
            }
        
        latest_score = session.feedback_history[-1].overall_score if session.feedback_history else 0
        best_score = session.best_feedback.overall_score if session.best_feedback else 0
        
        improvement = None
        if len(session.improvement_trajectory) > 1:
            first_score = session.improvement_trajectory[0]
            latest_score = session.improvement_trajectory[-1]
            improvement = latest_score - first_score
        
        return {
            "session_id": session_id,
            "question_prompt": session.question_prompt,
            "attempts": attempt_count,
            "latest_score": latest_score,
            "best_score": best_score,
            "improvement": improvement,
            "total_time_minutes": session.total_time_seconds // 60,
            "score_progression": session.improvement_trajectory,
            "can_retry": attempt_count < 5  # Limit to 5 attempts
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching progress: {str(e)}")

@router.get("/user-summary", response_model=FeedbackSummary)
async def get_user_feedback_summary(user_id: str = "keith"):
    """Get comprehensive feedback summary for user"""
    try:
        summary = feedback_service.get_user_feedback_summary(user_id)
        return summary
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching summary: {str(e)}")

@router.get("/questions/{question_id}/attempts")
async def get_question_attempts(question_id: str, user_id: str = "keith"):
    """Get all attempts for a specific question by user"""
    try:
        sessions = feedback_service._load_sessions()
        question_sessions = [
            s for s in sessions 
            if s.question_id == question_id and s.user_id == user_id
        ]
        
        all_attempts = []
        for session in question_sessions:
            for attempt in session.attempts:
                # Find corresponding feedback
                feedback = next(
                    (f for f in session.feedback_history if f.attempt_id == attempt.id), 
                    None
                )
                all_attempts.append({
                    "attempt": attempt,
                    "feedback": feedback,
                    "session_id": session.session_id
                })
        
        # Sort by attempt date
        all_attempts.sort(key=lambda x: x["attempt"].submitted_at, reverse=True)
        
        return {
            "question_id": question_id,
            "total_attempts": len(all_attempts),
            "attempts": all_attempts[:10]  # Return last 10 attempts
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching attempts: {str(e)}")

@router.delete("/sessions/{session_id}")
async def delete_practice_session(session_id: str):
    """Delete a practice session"""
    try:
        sessions = feedback_service._load_sessions()
        session_exists = any(s.session_id == session_id for s in sessions)
        
        if not session_exists:
            raise HTTPException(status_code=404, detail="Session not found")
        
        # Remove session
        updated_sessions = [s for s in sessions if s.session_id != session_id]
        feedback_service._save_sessions(updated_sessions)
        
        return {
            "success": True,
            "message": "Session deleted successfully"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting session: {str(e)}")

@router.get("/leaderboard")
async def get_leaderboard(limit: int = 10):
    """Get leaderboard of top performers (mock data for now)"""
    try:
        # This would normally query actual user data
        # For now, return mock leaderboard with Keith at the top
        leaderboard = [
            {
                "rank": 1,
                "user_id": "keith",
                "display_name": "Keith (You)",
                "average_score": 8.2,
                "total_sessions": 15,
                "best_score": 9.8,
                "improvement_rate": "+1.5"
            },
            {
                "rank": 2,
                "user_id": "alice",
                "display_name": "Alice M.",
                "average_score": 7.9,
                "total_sessions": 12,
                "best_score": 9.2,
                "improvement_rate": "+0.8"
            },
            {
                "rank": 3,
                "user_id": "bob",
                "display_name": "Bob K.",
                "average_score": 7.5,
                "total_sessions": 8,
                "best_score": 8.7,
                "improvement_rate": "+1.2"
            }
        ]
        
        return {
            "leaderboard": leaderboard[:limit],
            "total_users": len(leaderboard)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching leaderboard: {str(e)}")

@router.get("/analytics/performance")
async def get_performance_analytics(user_id: str = "keith"):
    """Get detailed performance analytics"""
    try:
        summary = feedback_service.get_user_feedback_summary(user_id)
        
        # Calculate additional analytics
        analytics = {
            "user_id": user_id,
            "overall_stats": {
                "total_sessions": summary.total_sessions,
                "total_attempts": summary.total_attempts,
                "average_score": summary.average_score,
                "current_streak": summary.current_streak
            },
            "score_distribution": {
                "excellent": 2,  # Mock data
                "good": 5,
                "average": 3,
                "needs_improvement": 1,
                "poor": 0
            },
            "improvement_areas": summary.improvement_areas,
            "strongest_areas": summary.strongest_areas,
            "recent_trend": "improving" if len(summary.score_trend) > 1 and summary.score_trend[-1] > summary.score_trend[0] else "stable",
            "recommended_focus": [
                "Practice more system design questions",
                "Work on answer structure",
                "Improve technical depth"
            ]
        }
        
        return analytics
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching analytics: {str(e)}")