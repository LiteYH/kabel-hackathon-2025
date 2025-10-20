from pydantic import BaseModel
from typing import Optional, Dict, Any, List


class QuizQuestion(BaseModel):
    id: int
    question: str
    options: List[str]
    correctAnswer: int
    explanation: str


class QuizData(BaseModel):
    questions: List[QuizQuestion]


class CertValidationResponse(BaseModel):
    success: bool
    quiz: QuizData
    message: str


class RoleMatchResponse(BaseModel):
    success: bool
    analysis: str
    message: str


class QuizSubmissionRequest(BaseModel):
    quiz_id: Optional[str] = None
    answers: Dict[str, Any]
    timestamp: Optional[str] = None


class QuizSubmissionResponse(BaseModel):
    success: bool
    score: Optional[float] = None
    message: str


class AnswerValidationRequest(BaseModel):
    question: str
    userAnswer: str
    correctAnswer: str
    explanation: str


class AnswerValidationResponse(BaseModel):
    isCorrect: bool
    feedback: str


class QuizSummaryRequest(BaseModel):
    field: str
    questionsData: List[Dict[str, Any]]


class QuizSummaryResponse(BaseModel):
    score: float
    correct: int
    total: int
    overallFeedback: str
    strengths: List[str]
    areasToImprove: List[str]
    recommendations: str
