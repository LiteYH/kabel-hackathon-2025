from enum import Enum
from typing import List, Optional
from pydantic import BaseModel

class DifficultyLevel(str, Enum):
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"

class CSField(str, Enum):
    FULL_STACK = "full_stack"
    BACKEND = "backend"
    FRONTEND = "frontend"
    DATA_ML = "data_ml"
    IT_MANAGEMENT = "it_management"
    CYBERSECURITY = "cybersecurity"
    SYSTEM_DESIGN = "system_design"
    DEVOPS = "devops"
    MOBILE = "mobile"
    QA_TESTING = "qa_testing"

class QuestionType(str, Enum):
    BEHAVIORAL = "behavioral"
    TECHNICAL = "technical"
    SITUATIONAL = "situational"
    SYSTEM_DESIGN = "system_design"

class ExpectedPoint(BaseModel):
    id: str
    bullet_text: str
    explanation: Optional[str] = None
    
class InterviewQuestion(BaseModel):
    id: str
    prompt: str
    cs_field: CSField
    subcategory: str  # e.g., "Frameworks", "Team Leadership", "API Design"
    question_type: QuestionType
    difficulty: DifficultyLevel
    expected_points: List[ExpectedPoint]
    time_hint_minutes: int
    tags: List[str]
    source_url: Optional[str] = None  # For scraped questions
    created_at: str
    
class QuestionCategory(BaseModel):
    field: CSField
    display_name: str
    description: str
    subcategories: List[str]
    question_count: int
    
class QuestionFilter(BaseModel):
    cs_field: Optional[CSField] = None
    difficulty: Optional[DifficultyLevel] = None
    question_type: Optional[QuestionType] = None
    tags: Optional[List[str]] = None
    subcategory: Optional[str] = None