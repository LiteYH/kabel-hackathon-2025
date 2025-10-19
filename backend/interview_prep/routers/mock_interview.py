"""
Mock Interview API Router - Handles mock interview session endpoints
"""

from fastapi import APIRouter, HTTPException
from typing import List, Optional
from pydantic import BaseModel

from ..models.feedback_models import AIFeedback
from ..services.mock_interview_service import MockInterviewService, MockInterviewSession, MockInterviewQuestion

router = APIRouter(prefix="/mock-interview", tags=["mock-interview"])

# Initialize service
mock_interview_service = MockInterviewService()

class CreateMockInterviewRequest(BaseModel):
    job_title: str
    company: Optional[str] = "Tech Company"

class SubmitAnswerRequest(BaseModel):
    session_id: str
    question_index: int
    answer: str
    time_taken_seconds: int

class MockInterviewResponse(BaseModel):
    session_id: str
    job_title: str
    company: str
    questions: List[MockInterviewQuestion]
    started_at: str
    total_questions: int

class CompleteInterviewResponse(BaseModel):
    success: bool
    session_id: str
    overall_score: float
    question_scores: List[float]
    feedback_summary: str
    strengths: List[str]
    improvement_areas: List[str]
    total_time_minutes: int

@router.post("/create", response_model=MockInterviewResponse)
async def create_mock_interview(request: CreateMockInterviewRequest):
    """Create a new mock interview session"""
    try:
        print(f"🚀 Creating mock interview for: {request.job_title}")
        
        session_id = mock_interview_service.create_mock_interview_session(
            request.job_title, 
            request.company
        )
        
        # Get the created session
        session = mock_interview_service.get_mock_interview_session(session_id)
        if not session:
            raise HTTPException(status_code=500, detail="Failed to create session")
        
        return MockInterviewResponse(
            session_id=session.session_id,
            job_title=session.job_title,
            company=session.company,
            questions=session.questions,
            started_at=session.started_at.isoformat(),
            total_questions=len(session.questions)
        )
        
    except Exception as e:
        print(f"❌ Error creating mock interview: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error creating mock interview: {str(e)}")

@router.get("/session/{session_id}", response_model=MockInterviewSession)
async def get_mock_interview_session(session_id: str):
    """Get mock interview session details"""
    try:
        session = mock_interview_service.get_mock_interview_session(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        return session
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching session: {str(e)}")

@router.post("/submit-answer")
async def submit_answer(request: SubmitAnswerRequest):
    """Submit an answer for a specific question in the mock interview"""
    try:
        print(f"📝 Submitting answer for question {request.question_index + 1} in session {request.session_id}")
        
        result = await mock_interview_service.submit_answer(
            request.session_id,
            request.question_index,
            request.answer,
            request.time_taken_seconds
        )
        
        return result
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print(f"❌ Error submitting answer: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error submitting answer: {str(e)}")

class CompleteInterviewRequest(BaseModel):
    session_id: str

@router.post("/complete", response_model=CompleteInterviewResponse)
async def complete_mock_interview(request: CompleteInterviewRequest):
    """Complete the mock interview and generate AI feedback"""
    try:
        print(f"🎯 Completing mock interview session: {request.session_id}")
        
        result = await mock_interview_service.complete_mock_interview(request.session_id)
        
        if not result["success"]:
            print(f"❌ Completion failed: {result.get('message', 'Unknown error')}")
            raise HTTPException(status_code=400, detail=result["message"])
        
        print(f"✅ Mock interview completed successfully: {result['session_id']}")
        
        return CompleteInterviewResponse(
            success=True,
            session_id=result["session_id"],
            overall_score=result["overall_score"],
            question_scores=result["question_scores"],
            feedback_summary=result["feedback_summary"],
            strengths=result["strengths"],
            improvement_areas=result["improvement_areas"],
            total_time_minutes=result["total_time_minutes"]
        )
        
    except ValueError as e:
        print(f"❌ ValueError in complete mock interview: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        print(f"❌ Unexpected error completing mock interview: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/recent", response_model=List[MockInterviewSession])
async def get_recent_mock_interviews(limit: int = 10):
    """Get recent mock interview sessions"""
    try:
        sessions = mock_interview_service.get_recent_mock_interviews(limit)
        return sessions
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching recent sessions: {str(e)}")

@router.get("/history", response_model=List[dict])
async def get_mock_interview_history(limit: int = 10):
    """Get mock interview history formatted for UI display"""
    try:
        sessions = mock_interview_service.get_recent_mock_interviews(limit)
        
        # Format for UI display
        history = []
        for session in sessions:
            history.append({
                "session_id": session.session_id,
                "job_title": session.job_title,
                "company": session.company,
                "started_at": session.started_at.isoformat(),
                "completed_at": session.completed_at.isoformat() if session.completed_at else None,
                "overall_score": session.overall_score,
                "total_questions": len(session.questions),
                "answered_questions": len([q for q in session.questions if q.answered]),
                "status": "completed" if session.session_completed else "in_progress",
                "total_time_minutes": session.total_time_seconds // 60,
                "feedback_summary": session.feedback_summary,
                "strengths": session.strengths,
                "improvement_areas": session.improvement_areas
            })
        
        return history
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching history: {str(e)}")

@router.get("/session/{session_id}/report")
async def get_mock_interview_report(session_id: str):
    """Get detailed report for a completed mock interview session"""
    try:
        session = mock_interview_service.get_mock_interview_session(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        if not session.session_completed:
            raise HTTPException(status_code=400, detail="Session not completed yet")
        
        # Format detailed report
        report = {
            "session_info": {
                "session_id": session.session_id,
                "job_title": session.job_title,
                "company": session.company,
                "started_at": session.started_at.isoformat(),
                "completed_at": session.completed_at.isoformat(),
                "total_time_minutes": session.total_time_seconds // 60
            },
            "overall_performance": {
                "overall_score": session.overall_score,
                "question_scores": session.question_scores,
                "feedback_summary": session.feedback_summary,
                "strengths": session.strengths,
                "improvement_areas": session.improvement_areas
            },
            "question_details": []
        }
        
        # Add detailed question information
        for i, question in enumerate(session.questions):
            question_detail = {
                "question_number": i + 1,
                "question_text": question.text,
                "question_type": question.type,
                "user_answer": question.user_answer,
                "score": question.feedback.overall_score if question.feedback else 0,
                "feedback": {
                    "technical_accuracy": question.feedback.technical_accuracy.score if question.feedback else 0,
                    "structure_clarity": question.feedback.structure_clarity.score if question.feedback else 0,
                    "completeness": question.feedback.completeness.score if question.feedback else 0,
                    "communication": question.feedback.communication.score if question.feedback else 0,
                    "strengths": question.feedback.strengths if question.feedback else [],
                    "improvement_priorities": question.feedback.improvement_priorities if question.feedback else [],
                    "overall_assessment": question.feedback.overall_assessment if question.feedback else "",
                    "recommended_next_steps": question.feedback.recommended_next_steps if question.feedback else []
                } if question.feedback else None
            }
            report["question_details"].append(question_detail)
        
        return report
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching report: {str(e)}")
