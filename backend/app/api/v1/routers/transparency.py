from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from fastapi.responses import JSONResponse
from typing import Optional
import os
import tempfile

from app.schemas.transparency import (
    CertValidationResponse,
    RoleMatchResponse,
    QuizSubmissionRequest,
    QuizSubmissionResponse,
    AnswerValidationRequest,
    AnswerValidationResponse,
    QuizSummaryRequest,
    QuizSummaryResponse,
    QuizData
)
from app.transparency.cert_validation import run_agent
from app.transparency.transparency import generate_analysis
from app.transparency.utils.quiz_utils import validate_answer, generate_quiz_summary
from langchain_google_genai import ChatGoogleGenerativeAI

router = APIRouter(prefix="/transparency", tags=["transparency"])


@router.post("/validate-certificate", response_model=CertValidationResponse, summary="Validate certificate and generate quiz")
async def validate_certificate(
    cert_file: Optional[UploadFile] = File(None),
    cert_description: Optional[str] = Form(None)
):
    """
    Validates a certificate (via PDF upload or description) and generates a quiz.
    
    - **cert_file**: PDF certificate file (optional)
    - **cert_description**: Text description of certificate (optional)
    
    At least one input method must be provided.
    """
    if not cert_file and not cert_description:
        raise HTTPException(
            status_code=400, 
            detail="Please provide either a certificate file or description"
        )
    
    file_path = None
    
    try:
        # Handle file upload
        if cert_file:
            # Save uploaded file temporarily
            suffix = os.path.splitext(cert_file.filename)[1]
            with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp_file:
                content = await cert_file.read()
                tmp_file.write(content)
                file_path = tmp_file.name
        
        # Run the agent
        result = run_agent(
            user_query="validate certificate",
            file_path=file_path,
            cert_description=cert_description
        )
        
        # Clean up temp file
        if file_path and os.path.exists(file_path):
            os.unlink(file_path)
        
        # Check if result is an error message
        if isinstance(result, str) and ("❌" in result or "⚠️" in result):
            raise HTTPException(status_code=400, detail=result)
        
        # Result should now be a dict with questions
        if isinstance(result, dict) and "questions" in result:
            try:
                quiz_data = QuizData(**result)
            except Exception as validation_error:
                raise HTTPException(
                    status_code=500, 
                    detail=f"Quiz validation error: {str(validation_error)}. Result structure: {result}"
                )
        else:
            # Fallback for old format
            raise HTTPException(
                status_code=500, 
                detail=f"Invalid quiz format returned. Type: {type(result)}, Content: {str(result)[:200]}"
            )
        
        return CertValidationResponse(
            success=True,
            quiz=quiz_data,
            message="Quiz generated successfully"
        )
    
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        if file_path and os.path.exists(file_path):
            os.unlink(file_path)
        raise
    except Exception as e:
        # Clean up temp file on error
        if file_path and os.path.exists(file_path):
            os.unlink(file_path)
        raise HTTPException(status_code=500, detail=f"Error processing certificate: {str(e)}")


@router.get("/role-match", response_model=RoleMatchResponse, summary="Get role matching analysis")
async def get_role_match():
    """
    Analyzes candidate skills against available roles and provides recommendations.
    """
    try:
        analysis = generate_analysis()
        
        return RoleMatchResponse(
            success=True,
            analysis=analysis,
            message="Role matching analysis completed"
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating role match: {str(e)}")


@router.post("/submit-quiz", response_model=QuizSubmissionResponse, summary="Submit quiz answers (optional)")
async def submit_quiz(submission: QuizSubmissionRequest):
    """
    Optional endpoint to validate quiz answers (for future use).
    Currently just returns a success response.
    """
    
    return QuizSubmissionResponse(
        success=True,
        score=None, 
        message="Quiz submitted successfully. Answers saved locally."
    )


@router.post("/validate-answer", response_model=AnswerValidationResponse, summary="Validate a single quiz answer with LLM")
async def validate_quiz_answer(request: AnswerValidationRequest):
    """
    Validates a user's answer using LLM and provides personalized feedback.
    
    - **question**: The quiz question
    - **userAnswer**: The answer the user selected
    - **correctAnswer**: The correct answer
    - **explanation**: Explanation of the correct answer
    """
    try:
        # Initialize LLM
        llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash-lite",
            temperature=0.7,
            google_api_key=os.getenv("GEMINI_API_KEY")
        )
        
        result = validate_answer(
            llm=llm,
            question=request.question,
            user_answer=request.userAnswer,
            correct_answer=request.correctAnswer,
            explanation=request.explanation
        )
        
        return AnswerValidationResponse(**result)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error validating answer: {str(e)}")


@router.post("/quiz-summary", response_model=QuizSummaryResponse, summary="Generate quiz summary and recommendations")
async def get_quiz_summary(request: QuizSummaryRequest):
    """
    Generates a comprehensive summary of quiz performance with personalized recommendations.
    
    - **field**: The subject/field of the quiz
    - **questionsData**: Array of questions with user answers and correctness
    """
    try:
        # Initialize LLM
        llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash-lite",
            temperature=0.7,
            google_api_key=os.getenv("GEMINI_API_KEY")
        )
        
        summary = generate_quiz_summary(
            llm=llm,
            questions_data=request.questionsData,
            field=request.field
        )
        
        return QuizSummaryResponse(**summary)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating summary: {str(e)}")
