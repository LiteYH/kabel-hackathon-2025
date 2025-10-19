from typing import Optional
from fastapi import APIRouter, HTTPException, Query, Depends
from interview_prep.models.question_models import CSField, DifficultyLevel, QuestionType, QuestionFilter
from interview_prep.schemas.question_schemas import (
    QuestionResponse, CategoryResponse, QuestionDetailResponse, QuestionSearchRequest
)
from interview_prep.services.question_service import QuestionService

router = APIRouter(prefix="/questions", tags=["questions"])

# Dependency to get question service
def get_question_service():
    return QuestionService()

@router.get("/categories", response_model=CategoryResponse)
async def get_categories(service: QuestionService = Depends(get_question_service)):
    """Get all CS field categories with question counts"""
    categories = service.get_all_categories()
    return CategoryResponse(categories=categories)

@router.get("/", response_model=QuestionResponse)
async def get_questions(
    cs_field: Optional[CSField] = Query(None, description="Filter by CS field"),
    difficulty: Optional[DifficultyLevel] = Query(None, description="Filter by difficulty level"),
    question_type: Optional[QuestionType] = Query(None, description="Filter by question type"),
    subcategory: Optional[str] = Query(None, description="Filter by subcategory"),
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(20, ge=1, le=100, description="Questions per page"),
    sort_by: str = Query("difficulty", description="Sort by: difficulty, created_at"),
    service: QuestionService = Depends(get_question_service)
):
    """Get filtered and paginated questions"""
    
    filters = QuestionFilter(
        cs_field=cs_field,
        difficulty=difficulty,
        question_type=question_type,
        subcategory=subcategory
    )
    
    questions, total_count = service.get_questions(
        filters=filters,
        page=page,
        per_page=per_page,
        sort_by=sort_by
    )
    
    return QuestionResponse(
        questions=questions,
        total_count=total_count,
        page=page,
        per_page=per_page
    )

@router.get("/{question_id}", response_model=QuestionDetailResponse)
async def get_question_detail(
    question_id: str,
    service: QuestionService = Depends(get_question_service)
):
    """Get detailed question with related questions"""
    
    question = service.get_question_by_id(question_id)
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")
    
    related_questions = service.get_related_questions(question_id, limit=5)
    
    return QuestionDetailResponse(
        question=question,
        related_questions=related_questions
    )

@router.post("/search", response_model=QuestionResponse) 
async def search_questions(
    search_request: QuestionSearchRequest,
    service: QuestionService = Depends(get_question_service)
):
    """Advanced question search with filters"""
    
    questions, total_count = service.get_questions(
        filters=search_request.filters,
        page=search_request.page,
        per_page=search_request.per_page,
        sort_by=search_request.sort_by
    )
    
    return QuestionResponse(
        questions=questions,
        total_count=total_count,
        page=search_request.page,
        per_page=search_request.per_page
    )