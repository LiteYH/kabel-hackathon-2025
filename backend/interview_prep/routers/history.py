from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta

from ..models.feedback_models import SessionHistory, UserProgress
from ..services.history_service import HistoryService

router = APIRouter(
    prefix="/history",
    tags=["Session History"]
)

history_service = HistoryService()

@router.get("/sessions", response_model=List[SessionHistory])
async def get_recent_sessions(
    limit: int = Query(default=10, ge=1, le=50, description="Number of sessions to return"),
    user_id: str = Query(default="keith", description="User ID")
):
    """Get recent practice sessions for display in UI"""
    try:
        sessions = history_service.get_recent_sessions(limit=limit)
        return sessions
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading sessions: {str(e)}")

@router.get("/sessions/{session_id}", response_model=Dict[str, Any])
async def get_session_details(session_id: str):
    """Get detailed information about a specific session"""
    try:
        session = history_service.get_session(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        return {
            "session": session.dict(),
            "timeline": [
                {
                    "timestamp": attempt.submitted_at,
                    "attempt_number": attempt.attempt_number,
                    "time_taken": attempt.time_taken_seconds,
                    "score": next((f.overall_score for f in session.feedback_history if f.attempt_id == attempt.id), 0)
                }
                for attempt in session.attempts
            ]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading session details: {str(e)}")

@router.get("/progress", response_model=UserProgress)
async def get_user_progress(user_id: str = Query(default="keith", description="User ID")):
    """Get comprehensive user progress and statistics"""
    try:
        progress = history_service.get_user_progress(user_id)
        return progress
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading user progress: {str(e)}")

@router.get("/analytics", response_model=Dict[str, Any])
async def get_performance_analytics(user_id: str = Query(default="keith", description="User ID")):
    """Get detailed performance analytics and insights"""
    try:
        analytics = history_service.get_performance_analytics(user_id)
        return analytics
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading analytics: {str(e)}")

@router.get("/sessions/search", response_model=List[SessionHistory])
async def search_sessions(
    q: str = Query(..., description="Search query"),
    category: Optional[str] = Query(None, description="Filter by CS field category"),
    limit: int = Query(default=20, ge=1, le=100, description="Number of results to return")
):
    """Search practice sessions by question content or category"""
    try:
        sessions = history_service.search_sessions(query=q, category=category)
        return sessions[:limit]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error searching sessions: {str(e)}")

@router.get("/sessions/date-range", response_model=List[SessionHistory])
async def get_sessions_by_date(
    start_date: datetime = Query(..., description="Start date (YYYY-MM-DD)"),
    end_date: datetime = Query(..., description="End date (YYYY-MM-DD)"),
    user_id: str = Query(default="keith", description="User ID")
):
    """Get sessions within a specific date range"""
    try:
        sessions = history_service.get_sessions_by_date_range(start_date, end_date)
        return sessions
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading sessions by date: {str(e)}")

@router.delete("/sessions/{session_id}")
async def delete_session(session_id: str):
    """Delete a practice session (for cleanup)"""
    try:
        success = history_service.delete_session(session_id)
        if not success:
            raise HTTPException(status_code=404, detail="Session not found")
        
        return {"message": "Session deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting session: {str(e)}")

@router.get("/stats/weekly", response_model=Dict[str, Any])
async def get_weekly_stats(user_id: str = Query(default="keith", description="User ID")):
    """Get weekly practice statistics"""
    try:
        # Get sessions from last 4 weeks
        end_date = datetime.now()
        start_date = end_date - timedelta(weeks=4)
        sessions = history_service.get_sessions_by_date_range(start_date, end_date)
        
        # Group by week
        weekly_stats = {}
        for session in sessions:
            week_start = session.started_at.date() - timedelta(days=session.started_at.weekday())
            week_key = week_start.isoformat()
            
            if week_key not in weekly_stats:
                weekly_stats[week_key] = {
                    "sessions": 0,
                    "total_time": 0,
                    "avg_score": 0,
                    "scores": []
                }
            
            weekly_stats[week_key]["sessions"] += 1
            weekly_stats[week_key]["total_time"] += session.duration_minutes
            weekly_stats[week_key]["scores"].append(session.final_score)
        
        # Calculate averages
        for week in weekly_stats:
            scores = weekly_stats[week]["scores"]
            weekly_stats[week]["avg_score"] = sum(scores) / len(scores) if scores else 0
            del weekly_stats[week]["scores"]  # Remove raw scores from response
        
        return {
            "weekly_breakdown": weekly_stats,
            "total_sessions": sum(w["sessions"] for w in weekly_stats.values()),
            "total_time_hours": sum(w["total_time"] for w in weekly_stats.values()) / 60
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading weekly stats: {str(e)}")

@router.get("/leaderboard", response_model=List[Dict[str, Any]])
async def get_leaderboard(
    category: Optional[str] = Query(None, description="Filter by CS field category"),
    time_period: str = Query(default="all_time", description="Time period: week, month, all_time")
):
    """Get leaderboard/top performances (placeholder for multi-user expansion)"""
    try:
        # For now, return current user's best sessions
        if time_period == "week":
            end_date = datetime.now()
            start_date = end_date - timedelta(weeks=1)
            sessions = history_service.get_sessions_by_date_range(start_date, end_date)
        elif time_period == "month":
            end_date = datetime.now()
            start_date = end_date - timedelta(days=30)
            sessions = history_service.get_sessions_by_date_range(start_date, end_date)
        else:
            sessions = history_service.get_recent_sessions(limit=100)
        
        # Filter by category if specified
        if category:
            sessions = [s for s in sessions if s.question_category == category]
        
        # Sort by best score and return top 10
        sessions.sort(key=lambda x: x.best_score, reverse=True)
        
        leaderboard = []
        for i, session in enumerate(sessions[:10]):
            leaderboard.append({
                "rank": i + 1,
                "user_id": session.user_id,
                "question_prompt": session.question_prompt[:100] + "..." if len(session.question_prompt) > 100 else session.question_prompt,
                "category": session.question_category,
                "score": session.best_score,
                "date": session.started_at,
                "attempts": session.attempts_count
            })
        
        return leaderboard
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading leaderboard: {str(e)}")