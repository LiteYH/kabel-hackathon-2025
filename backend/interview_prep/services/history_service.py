import json
import os
from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any
from statistics import mean

from ..models.feedback_models import (
    PracticeSession, AnswerAttempt, AIFeedback, SessionHistory, 
    UserProgress, FeedbackSummary
)
from ..models.question_models import InterviewQuestion
from .question_service import QuestionService

class HistoryService:
    """Service for managing practice session history and user progress"""
    
    def __init__(self):
        self.question_service = QuestionService()
        self.data_dir = os.path.join(os.path.dirname(__file__), "../data")
        self.sessions_file = os.path.join(self.data_dir, "practice_sessions.json")
        self.user_progress_file = os.path.join(self.data_dir, "user_progress.json")
        self.session_history_file = os.path.join(self.data_dir, "session_history.json")
        
        # Ensure data directory exists
        os.makedirs(self.data_dir, exist_ok=True)
    
    def save_session(self, session: PracticeSession) -> bool:
        """Save or update a practice session"""
        try:
            print(f"💾 Saving session {session.session_id} - completed: {session.session_completed}")
            print(f"📂 Session file path: {self.sessions_file}")
            print(f"📂 History file path: {self.session_history_file}")
            
            sessions = self._load_sessions()
            sessions[session.session_id] = session.dict()
            
            # Ensure directory exists
            os.makedirs(os.path.dirname(self.sessions_file), exist_ok=True)
            
            with open(self.sessions_file, 'w') as f:
                json.dump(sessions, f, indent=2, default=str)
            
            print(f"✅ Session saved to {self.sessions_file}")
            
            # Update session history for UI
            print(f"🔄 Updating session history for UI...")
            self._update_session_history(session)
            
            # Update user progress
            print(f"📈 Updating user progress...")
            self._update_user_progress(session)
            
            print(f"🎉 Session save completed successfully")
            return True
        except Exception as e:
            print(f"❌ Error saving session: {e}")
            import traceback
            traceback.print_exc()
            return False
    
    def get_session(self, session_id: str) -> Optional[PracticeSession]:
        """Get a specific practice session"""
        try:
            sessions = self._load_sessions()
            if session_id in sessions:
                return PracticeSession(**sessions[session_id])
            return None
        except Exception as e:
            print(f"Error loading session {session_id}: {e}")
            return None
    
    def get_recent_sessions(self, limit: int = 10) -> List[SessionHistory]:
        """Get recent practice sessions for UI display"""
        try:
            sessions = []
            
            # Load regular practice sessions
            try:
                with open(self.session_history_file, 'r') as f:
                    history_data = json.load(f)
                
                # Convert to SessionHistory objects
                practice_sessions = [SessionHistory(**session) for session in history_data]
                sessions.extend(practice_sessions)
            except (FileNotFoundError, json.JSONDecodeError):
                pass
            
            # Load mock interview sessions
            try:
                mock_sessions_file = os.path.join(self.data_dir, "mock_interview_sessions.json")
                if os.path.exists(mock_sessions_file):
                    with open(mock_sessions_file, 'r') as f:
                        mock_data = json.load(f)
                    
                    # Convert mock interview sessions to SessionHistory format
                    for mock_session in mock_data:
                        if mock_session.get('session_completed', False):
                            # Convert mock interview to SessionHistory format
                            session_history = SessionHistory(
                                session_id=mock_session['session_id'],
                                user_id=mock_session.get('user_id', 'keith'),
                                question_id=mock_session['session_id'],  # Use session_id as question_id for mock interviews
                                question_prompt=f"Mock Interview: {mock_session['job_title']} at {mock_session['company']}",
                                question_category="mock_interview",
                                difficulty="intermediate",
                                started_at=datetime.fromisoformat(mock_session['started_at']),
                                completed_at=datetime.fromisoformat(mock_session['completed_at']) if mock_session.get('completed_at') else None,
                                duration_minutes=mock_session.get('total_time_seconds', 0) // 60,
                                attempts_count=len([q for q in mock_session.get('questions', []) if q.get('answered', False)]),
                                best_score=mock_session.get('overall_score', 0.0),
                                final_score=mock_session.get('overall_score', 0.0),
                                improvement=0.0,  # Mock interviews don't have improvement tracking
                                status="completed",
                                user_answer=f"Completed mock interview with {len(mock_session.get('questions', []))} questions",
                                ai_feedback_summary=mock_session.get('feedback_summary', ''),
                                time_per_attempt_avg=mock_session.get('total_time_seconds', 0) // max(len(mock_session.get('questions', [])), 1),
                                retry_count=0,
                                key_improvements=mock_session.get('improvement_areas', [])
                            )
                            sessions.append(session_history)
            except (FileNotFoundError, json.JSONDecodeError):
                pass
            
            # Sort all sessions by date and return limited results
            sessions.sort(key=lambda x: x.started_at, reverse=True)
            return sessions[:limit]
            
        except Exception as e:
            print(f"Error loading session history: {e}")
            return []
    
    def get_user_progress(self, user_id: str = "keith") -> UserProgress:
        """Get comprehensive user progress statistics"""
        try:
            with open(self.user_progress_file, 'r') as f:
                progress_data = json.load(f)
            
            if user_id in progress_data:
                return UserProgress(**progress_data[user_id])
            else:
                # Return default progress for new user
                return UserProgress(user_id=user_id)
        except (FileNotFoundError, json.JSONDecodeError):
            return UserProgress(user_id=user_id)
        except Exception as e:
            print(f"Error loading user progress: {e}")
            return UserProgress(user_id=user_id)
    
    def get_sessions_by_date_range(self, start_date: datetime, end_date: datetime) -> List[SessionHistory]:
        """Get sessions within a date range"""
        all_sessions = self.get_recent_sessions(limit=1000)  # Get all sessions
        
        filtered_sessions = [
            session for session in all_sessions
            if start_date <= session.started_at <= end_date
        ]
        
        return filtered_sessions
    
    def get_performance_analytics(self, user_id: str = "keith") -> Dict[str, Any]:
        """Get detailed performance analytics"""
        progress = self.get_user_progress(user_id)
        recent_sessions = self.get_recent_sessions(limit=50)
        
        # Calculate trends
        if len(recent_sessions) > 1:
            score_trend = "improving" if recent_sessions[0].final_score > recent_sessions[-1].final_score else "declining"
        else:
            score_trend = "stable"
        
        # Category performance
        category_stats = {}
        for session in recent_sessions:
            category = session.question_category
            if category not in category_stats:
                category_stats[category] = {"scores": [], "sessions": 0}
            category_stats[category]["scores"].append(session.final_score)
            category_stats[category]["sessions"] += 1
        
        # Calculate averages
        for category in category_stats:
            scores = category_stats[category]["scores"]
            category_stats[category]["average"] = mean(scores) if scores else 0
        
        return {
            "overall_progress": progress.dict(),
            "score_trend": score_trend,
            "category_performance": category_stats,
            "recent_activity": {
                "sessions_last_7_days": len([s for s in recent_sessions if (datetime.now() - s.started_at).days <= 7]),
                "sessions_last_30_days": len([s for s in recent_sessions if (datetime.now() - s.started_at).days <= 30]),
                "avg_score_last_10": mean([s.final_score for s in recent_sessions[:10]]) if recent_sessions else 0
            }
        }
    
    def search_sessions(self, query: str, category: Optional[str] = None) -> List[SessionHistory]:
        """Search sessions by question content or category"""
        all_sessions = self.get_recent_sessions(limit=1000)
        
        filtered_sessions = []
        for session in all_sessions:
            # Search in question prompt
            if query.lower() in session.question_prompt.lower():
                if not category or session.question_category == category:
                    filtered_sessions.append(session)
        
        return filtered_sessions
    
    def delete_session(self, session_id: str) -> bool:
        """Delete a practice session (for cleanup)"""
        try:
            sessions = self._load_sessions()
            if session_id in sessions:
                del sessions[session_id]
                
                with open(self.sessions_file, 'w') as f:
                    json.dump(sessions, f, indent=2, default=str)
                
                # Also remove from history
                self._remove_from_history(session_id)
                return True
            return False
        except Exception as e:
            print(f"Error deleting session: {e}")
            return False
    
    def _load_sessions(self) -> Dict[str, Any]:
        """Load all sessions from storage"""
        try:
            with open(self.sessions_file, 'r') as f:
                return json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            return {}
    
    def _update_session_history(self, session: PracticeSession):
        """Update the session history for UI display"""
        try:
            print(f"📋 Updating session history for session: {session.session_id}")
            
            # Load existing history
            try:
                with open(self.session_history_file, 'r') as f:
                    history = json.load(f)
                print(f"📚 Loaded {len(history)} existing history entries")
            except (FileNotFoundError, json.JSONDecodeError) as e:
                print(f"📝 Creating new history file (previous error: {e})")
                history = []
            
            # Get question details
            question = self.question_service.get_question_by_id(session.question_id)
            if not question:
                return
            
            # Calculate session metrics
            duration_minutes = session.total_time_seconds // 60
            attempts_count = len(session.attempts)
            
            # Get best and final scores
            if session.feedback_history:
                scores = [feedback.overall_score for feedback in session.feedback_history]
                best_score = max(scores)
                final_score = scores[-1]
                improvement = final_score - scores[0] if len(scores) > 1 else 0
            else:
                best_score = final_score = improvement = 0
            
            # Create or update session history entry
            session_entry = {
                "session_id": session.session_id,
                "user_id": session.user_id,
                "question_id": session.question_id,
                "question_prompt": session.question_prompt,
                "question_category": question.cs_field.value,
                "difficulty": question.difficulty.value,
                "started_at": session.started_at.isoformat(),
                "completed_at": session.completed_at.isoformat() if session.completed_at else None,
                "duration_minutes": duration_minutes,
                "attempts_count": attempts_count,
                "best_score": best_score,
                "final_score": final_score,
                "improvement": improvement,
                "status": "completed" if session.session_completed else "in_progress",
                "user_answer": session.attempts[-1].user_answer if session.attempts else "",
                "ai_feedback_summary": session.feedback_history[-1].overall_assessment if session.feedback_history else "",
                "time_per_attempt_avg": duration_minutes / attempts_count if attempts_count > 0 else 0,
                "retry_count": attempts_count - 1,
                "key_improvements": session.feedback_history[-1].improvement_priorities if session.feedback_history else []
            }
            
            # Remove existing entry for this session and add updated one
            history = [h for h in history if h.get("session_id") != session.session_id]
            history.append(session_entry)
            
            # Keep only recent 100 sessions
            history.sort(key=lambda x: x["started_at"], reverse=True)
            history = history[:100]
            
            # Save updated history
            with open(self.session_history_file, 'w') as f:
                json.dump(history, f, indent=2, default=str)
                
        except Exception as e:
            print(f"Error updating session history: {e}")
    
    def _update_user_progress(self, session: PracticeSession):
        """Update user progress statistics"""
        try:
            # Load existing progress
            try:
                with open(self.user_progress_file, 'r') as f:
                    progress_data = json.load(f)
            except (FileNotFoundError, json.JSONDecodeError):
                progress_data = {}
            
            user_id = session.user_id
            if user_id not in progress_data:
                progress_data[user_id] = UserProgress(user_id=user_id).dict()
            
            progress = UserProgress(**progress_data[user_id])
            
            # Update basic stats
            progress.total_sessions += 1
            progress.total_practice_time_hours += session.total_time_seconds / 3600
            progress.total_attempts += len(session.attempts)
            progress.last_session_date = session.started_at
            
            # Calculate average score
            if session.feedback_history:
                scores = [feedback.overall_score for feedback in session.feedback_history]
                session_avg = mean(scores)
                
                # Update running average
                total_scores = (progress.average_score * (progress.total_sessions - 1)) + session_avg
                progress.average_score = total_scores / progress.total_sessions
                
                # Update score progression
                progress.score_progression.append(session_avg)
                if len(progress.score_progression) > 30:  # Keep last 30 sessions
                    progress.score_progression = progress.score_progression[-30:]
            
            # Update weekly stats
            now = datetime.now()
            week_start = now - timedelta(days=7)
            if session.started_at >= week_start:
                progress.sessions_this_week += 1
            
            month_start = now - timedelta(days=30)
            if session.started_at >= month_start:
                progress.sessions_this_month += 1
            
            # Update CS field stats
            question = self.question_service.get_question_by_id(session.question_id)
            if question and session.feedback_history:
                field = question.cs_field.value
                if field not in progress.field_stats:
                    progress.field_stats[field] = {
                        "sessions": 0,
                        "total_score": 0,
                        "average": 0,
                        "last_session": None
                    }
                
                field_stats = progress.field_stats[field]
                field_stats["sessions"] += 1
                field_stats["total_score"] += session.feedback_history[-1].overall_score
                field_stats["average"] = field_stats["total_score"] / field_stats["sessions"]
                field_stats["last_session"] = session.started_at.isoformat()
            
            # Update timestamp
            progress.updated_at = datetime.now()
            
            # Save updated progress
            progress_data[user_id] = progress.dict()
            with open(self.user_progress_file, 'w') as f:
                json.dump(progress_data, f, indent=2, default=str)
                
        except Exception as e:
            print(f"Error updating user progress: {e}")
    
    def _remove_from_history(self, session_id: str):
        """Remove session from history when deleted"""
        try:
            with open(self.session_history_file, 'r') as f:
                history = json.load(f)
            
            # Remove the session
            history = [h for h in history if h.get("session_id") != session_id]
            
            with open(self.session_history_file, 'w') as f:
                json.dump(history, f, indent=2, default=str)
        except Exception as e:
            print(f"Error removing session from history: {e}")