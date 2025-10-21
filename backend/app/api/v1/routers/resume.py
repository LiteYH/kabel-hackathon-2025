from fastapi import APIRouter, File, UploadFile, Form, HTTPException
from fastapi.responses import JSONResponse
from typing import List
import json

from app.schemas.resume import ResumeScore
from app.services.resume_analyzer import ResumeAnalyzer

router = APIRouter(prefix="/resume", tags=["resume"])


@router.post("/analyze", response_model=ResumeScore)
async def analyze_resume(
    resume: UploadFile = File(...),
    skills: str = Form(...),
    target_roles: str = Form(...)
):
    """
    Analyze a resume using Google Gemini AI
    
    - **resume**: PDF file of the resume
    - **skills**: JSON string array of user's skills
    - **target_roles**: JSON string array of target job roles
    """
    
    # Validate file type
    if not resume.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    try:
        # Parse JSON strings
        skills_list = json.loads(skills)
        target_roles_list = json.loads(target_roles)
        
        if not isinstance(skills_list, list) or not isinstance(target_roles_list, list):
            raise HTTPException(status_code=400, detail="Skills and target_roles must be arrays")
        
        if not skills_list or not target_roles_list:
            raise HTTPException(status_code=400, detail="Skills and target_roles cannot be empty")
        
        # Read resume content
        resume_content = await resume.read()
        
        # Initialize analyzer
        try:
            analyzer = ResumeAnalyzer()
        except ValueError as ve:
            # Handle initialization errors (like missing API key)
            raise HTTPException(status_code=500, detail=f"Service configuration error: {str(ve)}")
        
        # Extract text from PDF
        try:
            resume_text = analyzer.extract_text_from_pdf(resume_content)
        except Exception as pdf_error:
            raise HTTPException(status_code=400, detail=f"Failed to read PDF file: {str(pdf_error)}")
        
        if not resume_text.strip():
            raise HTTPException(status_code=400, detail="Could not extract text from PDF. The PDF might be empty or image-based.")
        
        # Analyze resume
        analysis_result = analyzer.analyze_resume(
            resume_text=resume_text,
            skills=skills_list,
            target_roles=target_roles_list
        )
        
        return ResumeScore(**analysis_result)
        
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=400, detail=f"Invalid JSON format for skills or target_roles: {str(e)}")
    except HTTPException:
        # Re-raise HTTPExceptions as-is
        raise
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"ERROR: {error_details}")  # Log to console for debugging
        raise HTTPException(status_code=500, detail=f"Error analyzing resume: {str(e)}")


@router.get("/health")
async def resume_health_check():
    """Check if resume analysis service is available"""
    try:
        # Try to initialize analyzer to check API key
        analyzer = ResumeAnalyzer()
        return {"status": "ok", "service": "resume_analyzer"}
    except Exception as e:
        return {"status": "error", "message": str(e)}
