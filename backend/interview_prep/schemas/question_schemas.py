from typing import List, Optional
from pydantic import BaseModel
from interview_prep.models.question_models import InterviewQuestion, QuestionCategory, QuestionFilter, CSField, DifficultyLevel, QuestionType

class QuestionResponse(BaseModel):
    questions: List[InterviewQuestion]
    total_count: int
    page: int
    per_page: int

class CategoryResponse(BaseModel):
    categories: List[QuestionCategory]

class QuestionDetailResponse(BaseModel):
    question: InterviewQuestion
    related_questions: List[InterviewQuestion]

class QuestionSearchRequest(BaseModel):
    query: Optional[str] = None
    filters: Optional[QuestionFilter] = None
    page: int = 1
    per_page: int = 20
    sort_by: str = "difficulty"  # difficulty, created_at, popularity