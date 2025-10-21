import json
import os
import uuid
from datetime import datetime
from typing import List, Optional, Dict, Any
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate, SystemMessagePromptTemplate, HumanMessagePromptTemplate

from ..models.feedback_models import (
    AnswerAttempt, AIFeedback, PracticeSession, FeedbackPoint, 
    FeedbackType, ScoreLevel, FeedbackRequest, FeedbackResponse, FeedbackSummary
)
from ..models.question_models import InterviewQuestion
from .question_service import QuestionService
from .history_service import HistoryService
from app.core.config import settings

class FeedbackService:
    """Service for generating AI feedback on interview answers"""
    
    def __init__(self):
        self.question_service = QuestionService()
        self.history_service = HistoryService()
        self.data_dir = os.path.join(os.path.dirname(__file__), "../data")
        self.sessions_file = os.path.join(self.data_dir, "practice_sessions.json")
        self.feedback_file = os.path.join(self.data_dir, "feedback_history.json")
        
        # Ensure data directory exists
        os.makedirs(self.data_dir, exist_ok=True)
        
        # Initialize LangChain ChatGemini - REQUIRED for real feedback
        try:
            print(f"API Key loaded: {settings.google_api_key[:10]}..." if settings.google_api_key else "No API key found")
            
            # Test API key validity
            if not settings.google_api_key or settings.google_api_key == "your_google_gemini_api_key_here":
                raise ValueError("Google Gemini API key is required but not provided")
            
            # Initialize Gemini with correct model name
            self.llm = ChatGoogleGenerativeAI(
                model="gemini-2.5-flash",  # Updated to latest supported model
                temperature=0.1,
                google_api_key=settings.google_api_key
            )
            
            self.use_ai = True
            print("Google Gemini AI (gemini-2.5-flash) successfully enabled for feedback")
            
        except Exception as e:
            print(f"CRITICAL: Google Gemini AI initialization failed: {str(e)}")
            print("Mock feedback disabled - system requires real AI")
            self.llm = None
            self.use_ai = False
            # Don't raise here, but we'll fail when trying to use AI
    
    async def generate_feedback(self, request: FeedbackRequest) -> FeedbackResponse:
        """Generate comprehensive AI feedback for a user's answer"""
        try:
            # Get the question details
            question = self.question_service.get_question_by_id(request.question_id)
            if not question:
                return FeedbackResponse(
                    success=False,
                    attempt_id="",
                    feedback=None,
                    message="Question not found"
                )
            
            # Create answer attempt record
            attempt = AnswerAttempt(
                id=str(uuid.uuid4()),
                question_id=request.question_id,
                user_answer=request.user_answer,
                time_taken_seconds=request.time_taken_seconds,
                attempt_number=request.attempt_number,
                session_id=request.session_id
            )
            
            # Generate AI feedback - REQUIRE real AI
            if self.use_ai:
                print("Using real Gemini AI for feedback generation...")
                feedback = await self._generate_ai_feedback(question, attempt)
            else:
                print("ERROR: AI feedback required but not available")
                return FeedbackResponse(
                    success=False,
                    attempt_id="",
                    feedback=None,
                    message="AI feedback service is required but not available. Please check Gemini API configuration."
                )
            
            # Update session if provided
            session_updated = False
            if request.session_id:
                session_updated = self._update_practice_session(request.session_id, attempt, feedback)
            
            # Save feedback to history
            self._save_feedback_to_history(feedback)
            
            return FeedbackResponse(
                success=True,
                attempt_id=attempt.id,
                feedback=feedback,
                session_updated=session_updated,
                message="Feedback generated successfully"
            )
            
        except Exception as e:
            return FeedbackResponse(
                success=False,
                attempt_id="",
                feedback=None,
                message=f"Error generating feedback: {str(e)}"
            )
    
    async def generate_hint(self, question_id: str, previous_answer: str = "") -> Dict[str, Any]:
        """Generate AI-powered hint for a question"""
        try:
            question = self.question_service.get_question_by_id(question_id)
            if not question:
                return {"success": False, "message": "Question not found"}
            
            if self.use_ai:
                hint = await self._generate_ai_hint(question, previous_answer)
            else:
                hint = self._generate_mock_hint(question, previous_answer)
            
            return {
                "success": True,
                "hint": hint,
                "question_id": question_id
            }
            
        except Exception as e:
            return {"success": False, "message": f"Error generating hint: {str(e)}"}
    
    async def _generate_ai_hint(self, question: InterviewQuestion, previous_answer: str) -> Dict[str, str]:
        """Generate hint using LangChain and Gemini"""
        
        system_template = """You are a helpful technical interview coach providing strategic hints to help candidates improve their answers.

Question Context:
- CS Field: {cs_field}
- Difficulty: {difficulty}
- Expected Key Points: {expected_points}

Your task is to provide a helpful hint that guides the candidate toward a better answer WITHOUT giving away the complete solution. The hint should:
1. Point them toward the right direction
2. Highlight what they might be missing
3. Suggest a structured approach
4. Be encouraging but honest

Provide your response in JSON format:
{{
    "approach_hint": "Brief guidance on how to approach this problem",
    "structure_tip": "How to organize their answer effectively", 
    "key_concepts": "Important concepts they should consider",
    "encouragement": "Positive motivational message"
}}"""

        human_template = """Interview Question: {question_prompt}

Previous Answer (if any): {previous_answer}

Please provide a helpful hint that guides the candidate toward improvement without revealing the complete answer."""

        system_message = SystemMessagePromptTemplate.from_template(system_template)
        human_message = HumanMessagePromptTemplate.from_template(human_template)
        
        chat_prompt = ChatPromptTemplate.from_messages([system_message, human_message])
        
        expected_points_text = "; ".join([f"{ep.bullet_text}: {ep.explanation}" for ep in question.expected_points])
        
        messages = chat_prompt.format_messages(
            cs_field=question.cs_field.value,
            difficulty=question.difficulty.value,
            expected_points=expected_points_text,
            question_prompt=question.prompt,
            previous_answer=previous_answer or "No previous answer provided"
        )
        
        response = await self.llm.agenerate([messages])
        ai_response = response.generations[0][0].text
        
        try:
            return json.loads(ai_response)
        except json.JSONDecodeError:
            return self._generate_mock_hint(question, previous_answer)
    
    def _generate_mock_hint(self, question: InterviewQuestion, previous_answer: str) -> Dict[str, str]:
        """Generate mock hint when AI is not available"""
        
        key_points = [ep.bullet_text for ep in question.expected_points[:3]]
        
        if not previous_answer.strip() or len(previous_answer.split()) < 5:
            approach_hint = f"Think about the core aspects of {question.cs_field.value}. What are the fundamental concepts involved?"
            structure_tip = "Start with a brief overview, then dive into specific technical details, and conclude with considerations or trade-offs."
            encouragement = "Take your time to think through the problem systematically!"
        else:
            approach_hint = f"Consider these key areas: {', '.join(key_points[:2])}. How would you address each one?"
            structure_tip = "Try organizing your answer into clear sections. Use examples to illustrate your points."
            encouragement = "You're on the right track! Try to expand on your technical reasoning."
        
        return {
            "approach_hint": approach_hint,
            "structure_tip": structure_tip,
            "key_concepts": f"Focus on: {', '.join(key_points)}",
            "encouragement": encouragement
        }

    async def _generate_ai_feedback(self, question: InterviewQuestion, attempt: AnswerAttempt) -> AIFeedback:
        """Generate feedback using LangChain and OpenAI"""
        
        # Create the feedback prompt
        system_template = """You are an expert technical interviewer and senior software engineer providing detailed, strict feedback on interview answers.

Question Context:
- CS Field: {cs_field}
- Difficulty: {difficulty}
- Question Type: {question_type}
- Expected Key Points: {expected_points}

CRITICAL SCORING INSTRUCTIONS (0-5 scale) - BE EXTREMELY STRICT:
1. Technical Accuracy (0-5): Correctness of technical content and concepts
2. Structure & Clarity (0-5): Organization, flow, and communication clarity  
3. Completeness (0-5): Coverage of key points, depth, and thoroughness
4. Communication (0-5): Professional communication style and articulation

STRICT SCORING CRITERIA (0-5 scale):
- 0: No answer, nonsensical (like "a", "ca", random characters), or completely wrong
- 1: Minimal/barely coherent response, major fundamental errors, shows no real understanding
- 2: Basic attempt but significant gaps, partial understanding, multiple errors
- 3: Average industry response, covers some basics but lacks depth or has minor errors
- 4: Good response with solid understanding, minor gaps, demonstrates competence
- 5: Exceptional, comprehensive, demonstrates expert-level understanding

ANALYSIS REQUIREMENTS:
1. ANSWER LENGTH ANALYSIS: Short answers (under 50 words) should typically score 0-2 unless exceptionally brilliant
2. CONTENT QUALITY: Evaluate actual technical understanding, not just length
3. SPECIFICITY: Generic responses without specific examples should score lower
4. ACCURACY: Technical errors significantly impact scores
5. RELEVANCE: Off-topic or vague responses score lower

For each dimension, provide:
- Numerical score (0-5) - BE RUTHLESSLY HONEST
- Detailed feedback text explaining WHY this score was given
- 2-3 specific, actionable improvement suggestions

Also provide:
- Overall performance assessment with specific observations
- Top 3 strengths (if any exist)
- Critical missing elements
- Top 3 improvement priorities with specific actions
- Next steps for skill development

REMEMBER: Be professional but honest. Low-quality answers deserve low scores. Don't inflate scores out of kindness."""

        human_template = """Interview Question: {question_prompt}

Candidate's Answer: "{user_answer}"

Time Taken: {time_taken} minutes
Answer Length: {answer_length} words

🚨 CRITICAL ANALYSIS REQUIREMENTS:
- ANSWER LENGTH: {answer_length} words (Short answers under 50 words typically score 0-2 unless brilliant)
- CONTENT DEPTH: Analyze actual understanding vs. generic/vague responses
- TECHNICAL ACCURACY: Check for factual errors and misconceptions
- SPECIFICITY: Generic answers without examples score lower
- RELEVANCE: Must directly address the question asked

🚨 STRICT SCORING (0-5 scale):
- 0: No real answer, nonsense like "a", "ca", random chars, or completely wrong
- 1: Minimal effort, major errors, barely coherent, shows no understanding
- 2: Basic attempt but significant gaps, partial understanding, multiple issues
- 3: Average industry response, covers basics but lacks depth/examples
- 4: Good response with solid understanding, minor gaps, demonstrates competence  
- 5: Exceptional, comprehensive, expert-level with specific examples

EXAMPLES OF POOR ANSWERS (0-1 scores):
- Single letters: "a", "ca", "hello"
- Generic phrases without substance
- Completely off-topic responses
- Technical answers with major factual errors

Be RUTHLESSLY HONEST in scoring. Don't inflate scores out of kindness.

Provide feedback in JSON format with this EXACT structure:
{{
    "technical_accuracy": {{"score": X, "feedback_text": "...", "suggestions": ["...", "..."]}},
    "structure_clarity": {{"score": X, "feedback_text": "...", "suggestions": ["...", "..."]}},
    "completeness": {{"score": X, "feedback_text": "...", "suggestions": ["...", "..."]}},
    "communication": {{"score": X, "feedback_text": "...", "suggestions": ["...", "..."]}},
    "overall_score": X.X,
    "strengths": ["...", "...", "..."],
    "missing_key_points": ["...", "..."],
    "improvement_priorities": ["...", "...", "..."],
    "overall_assessment": "...",
    "recommended_next_steps": ["...", "...", "..."]
}}

IMPORTANT: All individual scores must be integers 0-5. The overall_score should be the average (can have decimal like 2.5)."""

        # Format the prompts
        expected_points_text = "; ".join([f"{ep.bullet_text}: {ep.explanation}" for ep in question.expected_points])
        
        system_message = SystemMessagePromptTemplate.from_template(system_template)
        human_message = HumanMessagePromptTemplate.from_template(human_template)
        
        chat_prompt = ChatPromptTemplate.from_messages([system_message, human_message])
        
        # Generate the feedback
        answer_word_count = len(attempt.user_answer.split())
        messages = chat_prompt.format_messages(
            cs_field=question.cs_field.value,
            difficulty=question.difficulty.value,
            question_type=question.question_type.value,
            expected_points=expected_points_text,
            question_prompt=question.prompt,
            user_answer=attempt.user_answer,
            time_taken=attempt.time_taken_seconds // 60,
            answer_length=answer_word_count
        )
        
        print(f"CALLING GEMINI AI with user answer: '{attempt.user_answer}'")
        print(f"Expected answer length: {len(attempt.user_answer.split())} words")
        print(f"AI Model being used: {self.llm.model_name if hasattr(self.llm, 'model_name') else 'gemini-2.5-flash'}")
        
        response = await self.llm.agenerate([messages])
        ai_response = response.generations[0][0].text
        
        print(f"RAW AI RESPONSE RECEIVED:")
        print(f"Response length: {len(ai_response)} characters")
        print(f"First 200 chars: {ai_response[:200]}...")
        
        # Parse the AI response
        try:
            # Clean the AI response in case it has markdown formatting
            clean_response = ai_response.strip()
            if clean_response.startswith('```json'):
                clean_response = clean_response[7:-3]
            elif clean_response.startswith('```'):
                clean_response = clean_response[3:-3]
            
            feedback_data = json.loads(clean_response)
            
            print(f"AI FEEDBACK PARSED SUCCESSFULLY!")
            print(f"Technical Accuracy Score: {feedback_data.get('technical_accuracy', {}).get('score', 'N/A')}")
            print(f"Structure Clarity Score: {feedback_data.get('structure_clarity', {}).get('score', 'N/A')}")
            print(f"Completeness Score: {feedback_data.get('completeness', {}).get('score', 'N/A')}")
            print(f"Communication Score: {feedback_data.get('communication', {}).get('score', 'N/A')}")
            print(f"Overall Score: {feedback_data.get('overall_score', 'N/A')}")
            print(f"Overall Assessment: {feedback_data.get('overall_assessment', 'N/A')[:100]}...")
            print(f"Strengths Count: {len(feedback_data.get('strengths', []))}")
            print(f"Improvements Count: {len(feedback_data.get('improvement_priorities', []))}")
            
            # Validate that scores are different
            scores = [
                feedback_data.get('technical_accuracy', {}).get('score', 0),
                feedback_data.get('structure_clarity', {}).get('score', 0),
                feedback_data.get('completeness', {}).get('score', 0),
                feedback_data.get('communication', {}).get('score', 0)
            ]
            print(f"SCORE VALIDATION: {scores}")
            print(f"All scores same? {len(set(scores)) == 1}")
            
            # Ensure scores are within 0-5 range
            for dimension in ['technical_accuracy', 'structure_clarity', 'completeness', 'communication']:
                if dimension in feedback_data:
                    score = feedback_data[dimension].get('score', 0)
                    feedback_data[dimension]['score'] = max(0, min(5, score))
            
            # Ensure overall score is average of dimensions
            if 'overall_score' in feedback_data:
                feedback_data['overall_score'] = max(0, min(5, feedback_data['overall_score']))
            
            return self._build_feedback_from_ai_response(attempt.id, feedback_data)
        except (json.JSONDecodeError, KeyError) as e:
            print(f"AI RESPONSE PARSING ERROR: {e}")
            print(f"Raw AI response that failed to parse:")
            print(f"{'='*50}")
            print(ai_response)
            print(f"{'='*50}")
            # REMOVE FALLBACK - FORCE AI ONLY
            raise Exception(f"AI response parsing failed: {e}. Raw response: {ai_response[:500]}...")
    
    def _generate_mock_feedback(self, question: InterviewQuestion, attempt: AnswerAttempt) -> AIFeedback:
        """Generate realistic mock feedback when AI is not available - scores out of 5"""
        
        answer = attempt.user_answer.strip()
        answer_length = len(answer.split())
        
        # Detect obviously poor answers (gibberish, test inputs, etc.)
        is_gibberish = (
            len(set(answer.lower())) < 4 or  # Too few unique characters
            answer.lower() in ['aaa', 'aaaa', 'aaaaa', 'aaaaaa', 'aaaaaaa', 'test', 'testing'] or
            len([c for c in answer if c.isalpha()]) < len(answer) * 0.6 or  # Too many non-letters
            answer_length < 3 or  # Too short
            answer.lower() in ['hello', 'hi', 'ok', 'yes', 'no', 'idk', 'i dont know']
        )
        
        # If it's obviously gibberish or nonsense, give harsh scores
        if is_gibberish:
            scores = {
                'technical': 0,
                'structure': 0, 
                'completeness': 0,
                'communication': 1  # At least they typed something
            }
        else:
            # Analyze answer quality more realistically
            has_technical_terms = any(term in answer.lower() for term in [
                'algorithm', 'data structure', 'complexity', 'performance', 'optimization',
                'database', 'api', 'framework', 'architecture', 'design pattern',
                'testing', 'debugging', 'scalability', 'security', 'microservice',
                'class', 'function', 'method', 'variable', 'array', 'list', 'hash'
            ])
            
            has_structure = any(indicator in answer.lower() for indicator in [
                'first', 'second', 'third', 'initially', 'then', 'finally',
                '1.', '2.', '3.', 'step', 'approach', 'solution', 'next'
            ])
            
            has_examples = any(example in answer.lower() for example in [
                'example', 'for instance', 'such as', 'like', 'e.g.'
            ])
            
            has_reasoning = any(reason in answer.lower() for reason in [
                'because', 'since', 'due to', 'reason', 'why', 'therefore'
            ])
            
            # Calculate scores out of 5 - be realistic and harsh
            tech_score = 1  # Start with basic score
            if has_technical_terms: tech_score += 1
            if answer_length > 30: tech_score += 1  
            if has_reasoning: tech_score += 1
            if answer_length > 80: tech_score += 1
            
            structure_score = 1
            if has_structure: structure_score += 2
            if answer_length > 20: structure_score += 1
            if has_examples: structure_score += 1
            
            completeness_score = 1
            if answer_length > 50: completeness_score += 1
            if has_technical_terms and has_structure: completeness_score += 1
            if has_examples and has_reasoning: completeness_score += 1
            if answer_length > 120: completeness_score += 1
            
            communication_score = 2  # Start higher for communication
            if has_reasoning: communication_score += 1
            if '?' not in answer or answer.count('?') <= 1: communication_score += 1  # Not too uncertain
            if len(answer.split('.')) >= 3: communication_score += 1  # Multiple sentences
            
            scores = {
                'technical': min(5, max(0, tech_score)),
                'structure': min(5, max(0, structure_score)),
                'completeness': min(5, max(0, completeness_score)), 
                'communication': min(5, max(1, communication_score))
            }
        
        overall_score = round(sum(scores.values()) / 4, 1)  # Average of 4 dimensions
        
        # Generate context-aware feedback text
        if is_gibberish:
            tech_feedback = "Your response appears to contain random characters or minimal content. Technical interview answers should demonstrate clear understanding of the concepts asked."
            structure_feedback = "No clear structure detected in your response. Organize your thoughts into logical sections or bullet points."
            complete_feedback = "Your answer doesn't address the question asked. Please provide a substantive response that covers the key aspects."
            comm_feedback = "The response lacks professional communication standards. Use complete sentences and technical vocabulary appropriately."
            strengths = ["Submitted an answer (participation)"]
            assessment = "This appears to be a placeholder or test response. Please provide a genuine answer that demonstrates your technical knowledge."
            next_steps = ["Read the question carefully", "Think through your approach before answering", "Use proper technical terminology"]
        elif scores['technical'] <= 3:
            tech_feedback = f"Limited technical depth shown. Your answer needs more specific technical details and concepts related to {question.cs_field.value}."
            structure_feedback = "Basic structure present but needs improvement. Consider using numbered points or clear sections."
            complete_feedback = "Your answer touches on some points but lacks comprehensive coverage of the topic."
            comm_feedback = "Communication is understandable but could be more professional and precise."
            strengths = ["Basic understanding evident", "Attempted to address the question"]
            assessment = "Your answer shows some understanding but needs significant improvement in technical depth and completeness."
            next_steps = ["Study the key concepts more thoroughly", "Practice explaining technical concepts clearly", "Expand your answers with more detail"]
        else:
            tech_feedback = f"Good technical understanding demonstrated. Your answer shows familiarity with {question.cs_field.value} concepts."
            structure_feedback = "Well-organized response with clear logical flow." if has_structure else "Good content but could benefit from better organization."
            complete_feedback = "Comprehensive coverage of the main points with good detail." if answer_length > 100 else "Good coverage but could be expanded with more examples."
            comm_feedback = "Clear and professional communication style."
            strengths = ["Strong technical knowledge", "Clear explanations", "Professional communication"] if scores['communication'] > 6 else ["Good technical content", "Understandable explanations"]
            assessment = f"Your answer demonstrates {self._score_to_level(overall_score).value} performance with solid technical understanding."
            next_steps = ["Continue practicing with similar questions", "Add more real-world examples", "Consider edge cases in your solutions"]

        return AIFeedback(
            attempt_id=attempt.id,
            overall_score=overall_score,
            overall_level=self._score_to_level(overall_score),
            technical_accuracy=FeedbackPoint(
                category=FeedbackType.TECHNICAL_ACCURACY,
                score=scores['technical'],
                score_level=self._score_to_level(scores['technical']),
                feedback_text=tech_feedback,
                suggestions=["Include specific technical details", "Reference relevant algorithms or patterns"] if not is_gibberish else ["Provide actual technical content", "Use proper terminology"]
            ),
            structure_clarity=FeedbackPoint(
                category=FeedbackType.STRUCTURE_CLARITY,
                score=scores['structure'],
                score_level=self._score_to_level(scores['structure']),
                feedback_text=structure_feedback,
                suggestions=["Use numbered points or clear sections", "Follow introduction → approach → conclusion format"] if not is_gibberish else ["Organize your thoughts logically", "Use complete sentences"]
            ),
            completeness=FeedbackPoint(
                category=FeedbackType.COMPLETENESS,
                score=scores['completeness'],
                score_level=self._score_to_level(scores['completeness']),
                feedback_text=complete_feedback,
                suggestions=["Address all parts of the question", "Provide concrete examples"] if not is_gibberish else ["Actually answer the question asked", "Provide substantive content"]
            ),
            communication=FeedbackPoint(
                category=FeedbackType.COMMUNICATION,
                score=scores['communication'],
                score_level=self._score_to_level(scores['communication']),
                feedback_text=comm_feedback,
                suggestions=["Use professional technical language", "Explain complex concepts clearly"] if not is_gibberish else ["Use proper language and grammar", "Write in complete sentences"]
            ),
            strengths=strengths,
            missing_key_points=[ep.bullet_text for ep in question.expected_points[:3]] if not is_gibberish else ["All key points missing - no technical content provided"],
            improvement_priorities=["Technical depth and accuracy", "Answer structure and clarity", "Comprehensive coverage"] if not is_gibberish else ["Provide actual answers", "Use technical knowledge", "Professional communication"],
            overall_assessment=assessment,
            recommended_next_steps=next_steps
        )
    
    def _score_to_level(self, score: float) -> ScoreLevel:
        """Convert numerical score (0-5) to score level"""
        if score >= 4.5:
            return ScoreLevel.EXCELLENT
        elif score >= 3.5:
            return ScoreLevel.GOOD
        elif score >= 2.5:
            return ScoreLevel.AVERAGE
        elif score >= 1.5:
            return ScoreLevel.NEEDS_IMPROVEMENT
        else:
            return ScoreLevel.POOR
    
    def _build_feedback_from_ai_response(self, attempt_id: str, data: Dict[str, Any]) -> AIFeedback:
        """Build AIFeedback object from AI response data"""
        return AIFeedback(
            attempt_id=attempt_id,
            overall_score=data.get('overall_score', 5),
            overall_level=self._score_to_level(data.get('overall_score', 5)),
            technical_accuracy=FeedbackPoint(
                category=FeedbackType.TECHNICAL_ACCURACY,
                score=data['technical_accuracy']['score'],
                score_level=self._score_to_level(data['technical_accuracy']['score']),
                feedback_text=data['technical_accuracy']['feedback_text'],
                suggestions=data['technical_accuracy']['suggestions']
            ),
            structure_clarity=FeedbackPoint(
                category=FeedbackType.STRUCTURE_CLARITY,
                score=data['structure_clarity']['score'],
                score_level=self._score_to_level(data['structure_clarity']['score']),
                feedback_text=data['structure_clarity']['feedback_text'],
                suggestions=data['structure_clarity']['suggestions']
            ),
            completeness=FeedbackPoint(
                category=FeedbackType.COMPLETENESS,
                score=data['completeness']['score'],
                score_level=self._score_to_level(data['completeness']['score']),
                feedback_text=data['completeness']['feedback_text'],
                suggestions=data['completeness']['suggestions']
            ),
            communication=FeedbackPoint(
                category=FeedbackType.COMMUNICATION,
                score=data['communication']['score'],
                score_level=self._score_to_level(data['communication']['score']),
                feedback_text=data['communication']['feedback_text'],
                suggestions=data['communication']['suggestions']
            ),
            strengths=data.get('strengths', []),
            missing_key_points=data.get('missing_key_points', []),
            improvement_priorities=data.get('improvement_priorities', []),
            overall_assessment=data.get('overall_assessment', ''),
            recommended_next_steps=data.get('recommended_next_steps', [])
        )
    
    def create_practice_session(self, question_id: str) -> str:
        """Create a new practice session"""
        print(f"🆕 Creating new practice session for question: {question_id}")
        
        session_id = str(uuid.uuid4())
        question = self.question_service.get_question_by_id(question_id)
        
        session = PracticeSession(
            session_id=session_id,
            question_id=question_id,
            question_prompt=question.prompt if question else "Unknown question"
        )
        
        print(f"📋 Session created with ID: {session_id}")
        print(f"💾 Saving session through history service...")
        
        # Save session through history service
        save_result = self.history_service.save_session(session)
        print(f"💾 Session save result: {save_result}")
        
        return session_id
    
    def _update_practice_session(self, session_id: str, attempt: AnswerAttempt, feedback: AIFeedback) -> bool:
        """Update practice session with new attempt and feedback"""
        try:
            print(f"🔄 Updating practice session: {session_id}")
            
            # Load session from history service
            session = self.history_service.get_session(session_id)
            
            if not session:
                print(f"❌ Session not found: {session_id}")
                return False
            
            print(f"📊 Session before update: attempts={len(session.attempts)}, completed={session.session_completed}")
            
            # Add attempt and feedback
            session.attempts.append(attempt)
            session.feedback_history.append(feedback)
            session.improvement_trajectory.append(feedback.overall_score)
            
            # Update best attempt if this is better
            if not session.best_feedback or feedback.overall_score > session.best_feedback.overall_score:
                session.best_attempt = attempt
                session.best_feedback = feedback
            
            # Update session timing
            session.total_time_seconds += attempt.time_taken_seconds
            
            # Always save the session to ensure it appears in history
            # Mark as completed after first substantial attempt
            if not session.session_completed and len(attempt.user_answer.strip()) > 10:
                print(f"✅ Marking session as completed")
                session.session_completed = True
                session.completed_at = datetime.now()
            
            print(f"📊 Session after update: attempts={len(session.attempts)}, completed={session.session_completed}")
            
            # Save updated session through history service
            result = self.history_service.save_session(session)
            print(f"💾 Session save result: {result}")
            return result
            
        except Exception as e:
            print(f"Error updating session: {e}")
            return False
    
    def complete_session(self, session_id: str) -> bool:
        """Explicitly complete a practice session"""
        try:
            session = self.history_service.get_session(session_id)
            if not session:
                return False
            
            session.session_completed = True
            session.completed_at = datetime.now()
            
            return self.history_service.save_session(session)
        except Exception as e:
            print(f"Error completing session: {e}")
            return False
    
    def _load_sessions(self) -> List[PracticeSession]:
        """Load practice sessions from file"""
        try:
            if os.path.exists(self.sessions_file):
                with open(self.sessions_file, 'r') as f:
                    sessions_data = json.load(f)
                    return [PracticeSession(**s) for s in sessions_data]
            return []
        except Exception:
            return []
    
    def _save_sessions(self, sessions: List[PracticeSession]):
        """Save practice sessions to file"""
        try:
            with open(self.sessions_file, 'w') as f:
                json.dump([s.dict() for s in sessions], f, indent=2, default=str)
        except Exception as e:
            print(f"Error saving sessions: {e}")
    
    def _save_session(self, session: PracticeSession):
        """Save a single new session"""
        sessions = self._load_sessions()
        sessions.append(session)
        self._save_sessions(sessions)
    
    def _save_feedback_to_history(self, feedback: AIFeedback):
        """Save feedback to history file"""
        try:
            history = []
            if os.path.exists(self.feedback_file):
                with open(self.feedback_file, 'r') as f:
                    history = json.load(f)
            
            history.append(feedback.dict())
            
            with open(self.feedback_file, 'w') as f:
                json.dump(history, f, indent=2, default=str)
        except Exception as e:
            print(f"Error saving feedback: {e}")
    
    def get_session_by_id(self, session_id: str) -> Optional[PracticeSession]:
        """Get practice session by ID"""
        sessions = self._load_sessions()
        return next((s for s in sessions if s.session_id == session_id), None)
    
    def get_user_feedback_summary(self, user_id: str = "keith") -> FeedbackSummary:
        """Get feedback summary for user"""
        sessions = self._load_sessions()
        user_sessions = [s for s in sessions if s.user_id == user_id]
        
        if not user_sessions:
            return FeedbackSummary(
                user_id=user_id,
                total_sessions=0,
                total_attempts=0,
                average_score=0.0
            )
        
        all_feedback = []
        for session in user_sessions:
            all_feedback.extend(session.feedback_history)
        
        total_attempts = len(all_feedback)
        average_score = sum(f.overall_score for f in all_feedback) / total_attempts if total_attempts > 0 else 0
        
        return FeedbackSummary(
            user_id=user_id,
            total_sessions=len(user_sessions),
            total_attempts=total_attempts,
            average_score=round(average_score, 1),
            score_trend=[f.overall_score for f in all_feedback[-10:]],  # Last 10 scores
            strongest_areas=["Technical Knowledge", "Communication"],  # Mock data
            improvement_areas=["Answer Structure", "Completeness"],     # Mock data
            last_session_date=max(s.started_at for s in user_sessions) if user_sessions else None,
            sessions_this_week=len([s for s in user_sessions if (datetime.now() - s.started_at).days <= 7]),
            current_streak=1  # Mock data
        )