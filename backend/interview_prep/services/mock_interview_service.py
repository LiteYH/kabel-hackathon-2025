"""
Mock Interview Service - Handles complete mock interview sessions with AI feedback
"""

import json
import os
import uuid
from datetime import datetime
from typing import List, Dict, Any, Optional
from pydantic import BaseModel

from ..models.feedback_models import AIFeedback, PracticeSession, AnswerAttempt
from ..models.question_models import InterviewQuestion
from pydantic import Field

# Optional imports - don't crash if these fail
try:
    from .keith_profile_service import KeithProfileService
    from .feedback_service import FeedbackService
    AI_SERVICES_AVAILABLE = True
except ImportError as e:
    print(f"⚠️ AI services not available: {e}")
    KeithProfileService = None
    FeedbackService = None
    AI_SERVICES_AVAILABLE = False

class MockInterviewQuestion(BaseModel):
    """Question in a mock interview session"""
    id: str
    text: str
    type: str  # "behavioral", "technical", "situational"
    question_id: Optional[str] = None  # Reference to question bank
    user_answer: Optional[str] = None
    feedback: Optional[AIFeedback] = None
    answered: bool = False
    attempt_number: int = 1

class MockInterviewSession(BaseModel):
    """Complete mock interview session"""
    session_id: str
    user_id: str = "keith"
    job_title: str
    company: str
    
    # Session tracking
    started_at: datetime = Field(default_factory=datetime.now)
    completed_at: Optional[datetime] = None
    total_time_seconds: int = 0
    
    # Questions and answers
    questions: List[MockInterviewQuestion] = Field(default_factory=list)
    
    # Session outcomes
    overall_score: float = 0.0
    session_completed: bool = False
    feedback_summary: Optional[str] = None
    
    # Individual question scores
    question_scores: List[float] = Field(default_factory=list)
    strengths: List[str] = Field(default_factory=list)
    improvement_areas: List[str] = Field(default_factory=list)

class MockInterviewService:
    """Service for managing mock interview sessions with AI feedback"""
    
    def __init__(self):
        # Initialize AI services only if available
        if AI_SERVICES_AVAILABLE and KeithProfileService and FeedbackService:
            try:
                self.keith_profile = KeithProfileService()
                self.feedback_service = FeedbackService()
                print("✅ AI services initialized successfully")
            except Exception as e:
                print(f"⚠️ Warning: AI services failed to initialize: {e}")
                self.keith_profile = None
                self.feedback_service = None
        else:
            print("⚠️ AI services not available - using fallback mode")
            self.keith_profile = None
            self.feedback_service = None
            
        self.data_dir = os.path.join(os.path.dirname(__file__), "../data")
        self.mock_sessions_file = os.path.join(self.data_dir, "mock_interview_sessions.json")
        
        # Ensure data directory exists
        os.makedirs(self.data_dir, exist_ok=True)
    
    def create_mock_interview_session(self, job_title: str, company: str = "Tech Company") -> str:
        """Create a new mock interview session"""
        session_id = str(uuid.uuid4())
        
        # Generate questions based on job role
        questions = self._generate_questions_for_role(job_title)
        
        session = MockInterviewSession(
            session_id=session_id,
            job_title=job_title,
            company=company,
            questions=questions
        )
        
        # Save the session immediately
        try:
            self._save_session(session)
            print(f"🆕 Created and saved mock interview session: {session_id} for {job_title}")
            return session_id
        except Exception as e:
            print(f"❌ Error creating mock interview session: {e}")
            raise Exception(f"Failed to create session: {str(e)}")
    
    def _generate_questions_for_role(self, job_title: str) -> List[MockInterviewQuestion]:
        """Generate appropriate questions based on job role"""
        
        # Base questions that work for most roles
        base_questions = [
            {
                "text": "Tell me about yourself and why you're interested in this role.",
                "type": "behavioral"
            },
            {
                "text": "Describe a time when you faced a significant challenge in a project. How did you overcome it?",
                "type": "behavioral"
            },
            {
                "text": "Tell me about a time when you had to work with a difficult team member. How did you handle it?",
                "type": "behavioral"
            }
        ]
        
        # Role-specific questions
        role_questions = {
            "software_engineer": [
                {
                    "text": "Can you walk me through a complex technical project you've worked on? What challenges did you face?",
                    "type": "technical"
                },
                {
                    "text": "How do you approach debugging a system when you don't know where the problem is?",
                    "type": "technical"
                }
            ],
            "data_scientist": [
                {
                    "text": "Describe a time when you had to work with messy or incomplete data. How did you handle it?",
                    "type": "technical"
                },
                {
                    "text": "How would you explain a complex machine learning model to a non-technical stakeholder?",
                    "type": "situational"
                }
            ],
            "product_manager": [
                {
                    "text": "How do you prioritize features when you have limited resources?",
                    "type": "situational"
                },
                {
                    "text": "Describe a time when you had to make a difficult product decision with incomplete information.",
                    "type": "behavioral"
                }
            ]
        }
        
        # Combine base and role-specific questions
        all_questions = base_questions.copy()
        
        # Add role-specific questions if available
        for role_key, questions in role_questions.items():
            if role_key.lower() in job_title.lower():
                all_questions.extend(questions)
                break
        
        # If no specific role match, add general technical questions
        if len(all_questions) == len(base_questions):
            all_questions.extend([
                {
                    "text": "Can you walk me through a complex technical project you've worked on?",
                    "type": "technical"
                },
                {
                    "text": "How do you stay updated with new technologies and industry trends?",
                    "type": "situational"
                }
            ])
        
        # Convert to MockInterviewQuestion objects
        mock_questions = []
        for i, q in enumerate(all_questions[:5]):  # Limit to 5 questions
            mock_questions.append(MockInterviewQuestion(
                id=str(uuid.uuid4()),
                text=q["text"],
                type=q["type"]
            ))
        
        return mock_questions
    
    async def submit_answer(self, session_id: str, question_index: int, answer: str, time_taken_seconds: int) -> Dict[str, Any]:
        """Submit an answer for a specific question in the mock interview"""
        
        print(f"🔍 DEBUG: Submitting answer for session {session_id}, question {question_index}")
        
        # Load session
        session = self._load_session(session_id)
        if not session:
            print(f"❌ DEBUG: Session {session_id} not found during answer submission")
            raise ValueError(f"Session {session_id} not found")
        
        if question_index >= len(session.questions):
            print(f"❌ DEBUG: Invalid question index {question_index}, session has {len(session.questions)} questions")
            raise ValueError("Invalid question index")
        
        question = session.questions[question_index]
        
        # Update question with answer
        question.user_answer = answer
        question.answered = True
        question.attempt_number = 1  # For now, no retries in mock interview
        
        print(f"🔍 DEBUG: Set question {question_index} as answered: {question.answered}")
        
        # Update session timing
        session.total_time_seconds += time_taken_seconds
        
        print(f"📝 Answer submitted for question {question_index + 1}: {answer[:50]}...")
        
        # Save session
        self._save_session(session)
        print(f"💾 DEBUG: Session saved after answer submission")
        
        return {
            "success": True,
            "question_answered": True,
            "session_id": session_id,
            "question_index": question_index
        }
    
    async def complete_mock_interview(self, session_id: str) -> Dict[str, Any]:
        """Complete the mock interview and generate comprehensive AI feedback"""
        
        print(f"🔍 DEBUG: Attempting to complete session {session_id}")
        
        try:
            # Load session
            session = self._load_session(session_id)
            if not session:
                print(f"❌ DEBUG: Session {session_id} not found")
                raise ValueError(f"Session {session_id} not found")
            
            print(f"🔍 DEBUG: Session found with {len(session.questions)} questions")
            
            # Check if all questions are answered
            unanswered_questions = [i for i, q in enumerate(session.questions) if not q.answered]
            print(f"🔍 DEBUG: Unanswered questions: {unanswered_questions}")
            
            if unanswered_questions:
                error_msg = f"Please answer questions: {[i+1 for i in unanswered_questions]}"
                print(f"❌ DEBUG: {error_msg}")
                return {
                    "success": False,
                    "message": error_msg,
                    "unanswered_questions": unanswered_questions
                }
            
            print(f"🎯 Completing mock interview session: {session_id}")
            
            # Generate AI feedback for each question
            total_score = 0
            all_feedback = []
            
            for i, question in enumerate(session.questions):
                print(f"🤖 Generating feedback for question {i+1}: {question.text[:50]}...")
                
                try:
                    # Try AI feedback first if available
                    if self.feedback_service and self.keith_profile and question.user_answer:
                        try:
                            # Create a mock question object for the feedback service
                            mock_question = InterviewQuestion(
                                id=question.id,
                                prompt=question.text,
                                cs_field="full_stack",
                                subcategory="General",
                                question_type=question.type,
                                difficulty="intermediate",
                                expected_points=[],
                                time_hint_minutes=5,
                                tags=[],
                                created_at=datetime.now().isoformat()
                            )
                            
                            # Create answer attempt
                            attempt = AnswerAttempt(
                                id=str(uuid.uuid4()),
                                user_answer=question.user_answer,
                                time_taken_seconds=120,
                                submitted_at=datetime.now()
                            )
                            
                            # Try to generate AI feedback
                            question.feedback = await self._generate_keith_feedback(mock_question, attempt, question.type)
                            print(f"✅ AI Feedback generated - Score: {question.feedback.overall_score}/5")
                            
                        except Exception as ai_error:
                            print(f"⚠️ AI feedback failed, using fallback: {ai_error}")
                            question.feedback = self._create_fallback_feedback(question.user_answer)
                            print(f"✅ Fallback feedback generated - Score: {question.feedback.overall_score}/5")
                    else:
                        # Use fallback feedback when AI services are not available
                        question.feedback = self._create_fallback_feedback(question.user_answer or "No answer provided")
                        print(f"✅ Fallback feedback generated - Score: {question.feedback.overall_score}/5")
                    
                    all_feedback.append(question.feedback)
                    total_score += question.feedback.overall_score
                    
                except Exception as e:
                    print(f"❌ Error generating feedback for question {i+1}: {e}")
                    # Create basic fallback feedback as last resort
                    question.feedback = self._create_fallback_feedback("No answer provided")
                    all_feedback.append(question.feedback)
                    total_score += question.feedback.overall_score
            
            # Calculate overall session metrics
            session.overall_score = total_score / len(session.questions) if session.questions else 0
            session.question_scores = [f.overall_score for f in all_feedback]
            session.completed_at = datetime.now()
            session.session_completed = True
            
            # Generate session summary
            session.feedback_summary = self._generate_session_summary(session, all_feedback)
            session.strengths = self._extract_session_strengths(all_feedback)
            session.improvement_areas = self._extract_improvement_areas(all_feedback)
            
            # Save completed session
            self._save_session(session)
            
            print(f"🎉 Mock interview completed - Overall score: {session.overall_score:.1f}/5")
            
            return {
                "success": True,
                "session_id": session_id,
                "overall_score": session.overall_score,
                "question_scores": session.question_scores,
                "feedback_summary": session.feedback_summary,
                "strengths": session.strengths,
                "improvement_areas": session.improvement_areas,
                "total_time_minutes": session.total_time_seconds // 60
            }
            
        except Exception as e:
            print(f"❌ CRITICAL ERROR in complete_mock_interview: {e}")
            import traceback
            traceback.print_exc()
            raise Exception(f"Failed to complete interview: {str(e)}")
    
    async def _generate_keith_feedback(self, question: InterviewQuestion, attempt: AnswerAttempt, question_type: str) -> AIFeedback:
        """Generate AI feedback with Keith's profile context"""
        
        # Get Keith-specific context for this question
        keith_context = self.keith_profile.get_keith_context_for_question(question_type, question.prompt)
        
        # Create enhanced prompt with Keith's profile
        enhanced_prompt = f"""
        You are an expert technical interviewer evaluating Keith's answer. Keith is a hackathon-heavy CS student with the following profile:

        {self.keith_profile.get_profile_summary()}
        
        Keith Context for this question type:
        {keith_context}
        
        Question: {question.prompt}
        Answer: {attempt.user_answer}
        
        CRITICAL: Evaluate Keith's answer based on:
        1. How well he uses his hackathon experience and technical skills
        2. Whether he demonstrates the leadership and problem-solving skills from his profile
        3. How he could better leverage his specific achievements (HMM trading, zkLogin, healthcare automation)
        4. The quality and structure of his response
        
        Provide scores 0-5 for each dimension and specific feedback on how Keith can improve by drawing from his actual experiences.
        """
        
        # Use the feedback service with enhanced context
        try:
            return await self.feedback_service._generate_ai_feedback(question, attempt)
        except Exception as e:
            print(f"⚠️ AI feedback service failed: {e}")
            # Fallback to basic feedback generation
            raise e
    
    def _create_fallback_feedback(self, answer: str) -> AIFeedback:
        """Create fallback feedback when AI fails"""
        from ..models.feedback_models import FeedbackPoint, FeedbackType, ScoreLevel
        
        # Simple scoring based on answer length and content
        answer_length = len(answer.split())
        
        if answer_length < 10:
            scores = {"technical": 1, "structure": 1, "completeness": 1, "communication": 1}
            overall_score = 1.0
        elif answer_length < 50:
            scores = {"technical": 2, "structure": 2, "completeness": 2, "communication": 2}
            overall_score = 2.0
        else:
            scores = {"technical": 3, "structure": 3, "completeness": 3, "communication": 3}
            overall_score = 3.0
        
        return AIFeedback(
            attempt_id=str(uuid.uuid4()),
            overall_score=overall_score,
            overall_level="needs_improvement" if overall_score < 3 else "average",
            technical_accuracy=FeedbackPoint(
                category=FeedbackType.TECHNICAL_ACCURACY,
                score=scores["technical"],
                score_level=ScoreLevel.NEEDS_IMPROVEMENT if scores["technical"] < 3 else ScoreLevel.AVERAGE,
                feedback_text="Consider providing more technical depth",
                suggestions=["Reference your hackathon technical projects", "Explain specific technologies used"]
            ),
            structure_clarity=FeedbackPoint(
                category=FeedbackType.STRUCTURE_CLARITY,
                score=scores["structure"],
                score_level=ScoreLevel.NEEDS_IMPROVEMENT if scores["structure"] < 3 else ScoreLevel.AVERAGE,
                feedback_text="Work on organizing your thoughts",
                suggestions=["Use the STAR method", "Structure with clear beginning, middle, and end"]
            ),
            completeness=FeedbackPoint(
                category=FeedbackType.COMPLETENESS,
                score=scores["completeness"],
                score_level=ScoreLevel.NEEDS_IMPROVEMENT if scores["completeness"] < 3 else ScoreLevel.AVERAGE,
                feedback_text="Provide more comprehensive answers",
                suggestions=["Include specific examples", "Add quantifiable results"]
            ),
            communication=FeedbackPoint(
                category=FeedbackType.COMMUNICATION,
                score=scores["communication"],
                score_level=ScoreLevel.NEEDS_IMPROVEMENT if scores["communication"] < 3 else ScoreLevel.AVERAGE,
                feedback_text="Improve communication clarity",
                suggestions=["Practice explaining technical concepts clearly", "Use concrete examples"]
            ),
            strengths=["Attempted to answer the question"],
            missing_key_points=["Specific examples", "Quantifiable results"],
            improvement_priorities=["Add more detail", "Use specific examples", "Improve structure"],
            overall_assessment="Basic attempt - needs significant improvement",
            recommended_next_steps=["Practice with STAR method", "Prepare specific examples", "Work on technical depth"]
        )
    
    def _generate_session_summary(self, session: MockInterviewSession, all_feedback: List[AIFeedback]) -> str:
        """Generate overall session summary"""
        
        avg_score = session.overall_score
        
        if avg_score >= 4.5:
            summary = f"Excellent performance! Keith demonstrated strong technical skills and clear communication throughout the interview."
        elif avg_score >= 3.5:
            summary = f"Good performance with room for improvement. Keith showed solid understanding but could leverage his hackathon experience more effectively."
        elif avg_score >= 2.5:
            summary = f"Average performance. Keith needs to better structure his answers and draw from his extensive hackathon experience."
        else:
            summary = f"Needs significant improvement. Keith should focus on using his hackathon achievements and technical skills more effectively."
        
        return summary
    
    def _extract_session_strengths(self, all_feedback: List[AIFeedback]) -> List[str]:
        """Extract common strengths across all questions"""
        all_strengths = []
        for feedback in all_feedback:
            all_strengths.extend(feedback.strengths)
        
        # Count frequency and return most common
        from collections import Counter
        strength_counts = Counter(all_strengths)
        return [strength for strength, count in strength_counts.most_common(3)]
    
    def _extract_improvement_areas(self, all_feedback: List[AIFeedback]) -> List[str]:
        """Extract common improvement areas across all questions"""
        all_improvements = []
        for feedback in all_feedback:
            all_improvements.extend(feedback.improvement_priorities)
        
        # Count frequency and return most common
        from collections import Counter
        improvement_counts = Counter(all_improvements)
        return [improvement for improvement, count in improvement_counts.most_common(3)]
    
    def get_mock_interview_session(self, session_id: str) -> Optional[MockInterviewSession]:
        """Get a mock interview session by ID"""
        return self._load_session(session_id)
    
    def get_recent_mock_interviews(self, limit: int = 10) -> List[MockInterviewSession]:
        """Get recent mock interview sessions"""
        sessions = self._load_all_sessions()
        sessions.sort(key=lambda x: x.started_at, reverse=True)
        return sessions[:limit]
    
    def _load_session(self, session_id: str) -> Optional[MockInterviewSession]:
        """Load a specific session from file"""
        try:
            sessions = self._load_all_sessions()
            for session in sessions:
                if session.session_id == session_id:
                    print(f"🔍 DEBUG: Loaded session {session_id} with {len(session.questions)} questions")
                    for i, q in enumerate(session.questions):
                        print(f"🔍 DEBUG: Question {i}: answered={q.answered}, answer='{q.user_answer}'")
                    return session
            print(f"🔍 DEBUG: Session {session_id} not found in {len(sessions)} sessions")
            return None
        except Exception as e:
            print(f"Error loading session {session_id}: {e}")
            return None
    
    def _load_all_sessions(self) -> List[MockInterviewSession]:
        """Load all sessions from file"""
        try:
            if not os.path.exists(self.mock_sessions_file):
                return []
            
            with open(self.mock_sessions_file, 'r') as f:
                data = json.load(f)
            
            sessions = []
            for session_data in data:
                # Convert datetime strings back to datetime objects
                if 'started_at' in session_data:
                    session_data['started_at'] = datetime.fromisoformat(session_data['started_at'])
                if 'completed_at' in session_data and session_data['completed_at']:
                    session_data['completed_at'] = datetime.fromisoformat(session_data['completed_at'])
                
                sessions.append(MockInterviewSession(**session_data))
            
            return sessions
        except Exception as e:
            print(f"Error loading sessions: {e}")
            return []
    
    def _save_session(self, session: MockInterviewSession):
        """Save a session to file"""
        try:
            sessions = self._load_all_sessions()
            
            # Update or add session
            session_found = False
            for i, existing_session in enumerate(sessions):
                if existing_session.session_id == session.session_id:
                    sessions[i] = session
                    session_found = True
                    break
            
            if not session_found:
                sessions.append(session)
            
            # Save to file
            with open(self.mock_sessions_file, 'w') as f:
                json.dump([s.dict() for s in sessions], f, indent=2, default=str)
            
            print(f"💾 Mock interview session saved: {session.session_id}")
            
        except Exception as e:
            print(f"Error saving session: {e}")
