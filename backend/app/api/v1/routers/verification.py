from fastapi import APIRouter, File, UploadFile, HTTPException, Body
from fastapi.responses import JSONResponse
from typing import Dict
import uuid
from datetime import datetime

from app.schemas.verification import (
    ResumeUploadResponse,
    MCQGenerationRequest,
    MCQGenerationResponse,
    MCQSubmissionRequest,
    MCQSubmissionResponse,
    VerificationStatus,
    GitHubUserReposResponse,
    MCQQuestion,
    GitHubRepoInfo
)
from app.services.verification_service import VerificationService
from app.services.github_service import GitHubService

router = APIRouter(prefix="/verification", tags=["verification"])

# In-memory storage for demo purposes
# In production, use a database
verification_sessions: Dict[str, Dict] = {}
user_verifications: Dict[str, Dict] = {}


@router.post("/upload-resume", response_model=ResumeUploadResponse)
async def upload_resume_for_verification(
    resume: UploadFile = File(..., description="Resume PDF file"),
    github_username: str = Body(..., embed=True, description="GitHub username")
):
    """
    Upload resume and extract project names
    
    - **resume**: PDF file of the resume
    - **github_username**: User's GitHub username
    """
    
    # Validate file type
    if not resume.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    # Validate GitHub username
    if not github_username or len(github_username.strip()) < 1:
        raise HTTPException(status_code=400, detail="GitHub username is required")
    
    try:
        # Initialize services
        verification_service = VerificationService()
        github_service = GitHubService()
        
        # Validate GitHub username exists
        if not github_service.validate_username(github_username):
            raise HTTPException(status_code=404, detail=f"GitHub user '{github_username}' not found")
        
        # Read resume content
        resume_content = await resume.read()
        
        # Extract text from PDF
        try:
            resume_text = verification_service.extract_text_from_pdf(resume_content)
        except Exception as pdf_error:
            raise HTTPException(status_code=400, detail=f"Failed to read PDF file: {str(pdf_error)}")
        
        if not resume_text.strip():
            raise HTTPException(
                status_code=400,
                detail="Could not extract text from PDF. The PDF might be empty or image-based."
            )
        
        # Extract project names from resume
        projects = verification_service.extract_project_names(resume_text)
        
        return ResumeUploadResponse(
            message="Resume uploaded successfully" if projects else "Resume uploaded, but no projects found",
            projects_found=projects,
            github_username=github_username
        )
        
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"ERROR: {error_details}")
        raise HTTPException(status_code=500, detail=f"Error processing resume: {str(e)}")


@router.post("/generate-mcq", response_model=MCQGenerationResponse)
async def generate_mcq_questions(request: MCQGenerationRequest):
    """
    Generate MCQ questions based on GitHub project
    
    - **github_username**: GitHub username
    - **project_name**: Name of the project repository
    - **num_questions**: Number of questions to generate (5-20)
    """
    
    try:
        print(f"\n=== MCQ Generation Request ===")
        print(f"Username: {request.github_username}")
        print(f"Project: {request.project_name}")
        print(f"Num Questions: {request.num_questions}")
        
        verification_service = VerificationService()
        
        # Generate questions
        questions_with_answers = verification_service.generate_mcq_questions(
            github_username=request.github_username,
            project_name=request.project_name,
            num_questions=request.num_questions
        )
        
        if not questions_with_answers:
            raise HTTPException(
                status_code=500,
                detail="Could not generate questions. Please try again or select a different project."
            )
        
        print(f"Successfully generated {len(questions_with_answers)} questions")
        
        # Create session
        session_id = str(uuid.uuid4())
        
        # Calculate total points
        total_points = sum(q['points'] for q in questions_with_answers)
        
        # Store session with correct answers
        verification_sessions[session_id] = {
            'questions': questions_with_answers,
            'github_username': request.github_username,
            'project_name': request.project_name,
            'created_at': datetime.now().isoformat(),
            'total_points': total_points
        }
        
        # Prepare questions without correct answers for response
        questions_for_user = [
            MCQQuestion(
                id=idx,
                question=q['question'],
                options=q['options'],
                difficulty=q['difficulty'],
                points=q['points']
            )
            for idx, q in enumerate(questions_with_answers)
        ]
        
        return MCQGenerationResponse(
            session_id=session_id,
            questions=questions_for_user,
            total_points=total_points,
            project_name=request.project_name,
            github_username=request.github_username
        )
        
    except ValueError as ve:
        print(f"Validation error: {ve}")
        raise HTTPException(status_code=400, detail=str(ve))
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"ERROR in generate_mcq_questions endpoint:")
        print(error_details)
        
        # Provide more user-friendly error message
        error_msg = str(e)
        if "JSON" in error_msg or "parse" in error_msg.lower():
            error_msg = "AI service returned invalid response. Please try again."
        elif "API" in error_msg or "Gemini" in error_msg:
            error_msg = "AI service is unavailable. Please check your API key and try again."
        
        raise HTTPException(status_code=500, detail=f"Error generating questions: {error_msg}")


@router.post("/submit-answers", response_model=MCQSubmissionResponse)
async def submit_mcq_answers(request: MCQSubmissionRequest):
    """
    Submit MCQ answers and get verification result
    
    - **session_id**: Session ID from question generation
    - **answers**: List of user's answers
    """
    
    # Retrieve session
    if request.session_id not in verification_sessions:
        raise HTTPException(status_code=404, detail="Session not found or expired")
    
    session = verification_sessions[request.session_id]
    questions = session['questions']
    
    # Validate number of answers
    if len(request.answers) != len(questions):
        raise HTTPException(
            status_code=400,
            detail=f"Expected {len(questions)} answers, got {len(request.answers)}"
        )
    
    try:
        verification_service = VerificationService()
        
        # Extract user answers in order
        user_answers = [ans.selected_answer for ans in sorted(request.answers, key=lambda x: x.question_id)]
        
        # Calculate score
        score, total_points = verification_service.calculate_score(questions, user_answers)
        
        # Check if verified
        is_verified = verification_service.is_verified(score, total_points)
        
        # Calculate statistics
        correct_answers = sum(
            1 for q, ans in zip(questions, user_answers)
            if q['correct_answer'] == ans
        )
        percentage = (score / total_points * 100) if total_points > 0 else 0
        
        # Store verification result if verified
        if is_verified:
            # Use github_username as user identifier
            user_id = session['github_username']
            user_verifications[user_id] = {
                'is_verified': True,
                'score': score,
                'total_points': total_points,
                'percentage': percentage,
                'verified_at': datetime.now().isoformat(),
                'github_username': session['github_username'],
                'project_name': session['project_name']
            }
        
        # Clean up session
        del verification_sessions[request.session_id]
        
        return MCQSubmissionResponse(
            score=score,
            total_points=total_points,
            percentage=round(percentage, 2),
            is_verified=is_verified,
            correct_answers=correct_answers,
            total_questions=len(questions),
            message="Congratulations! You are now verified." if is_verified else "Score below 70%. Please try again."
        )
        
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"ERROR: {error_details}")
        raise HTTPException(status_code=500, detail=f"Error processing answers: {str(e)}")


@router.get("/status/{github_username}", response_model=VerificationStatus)
async def get_verification_status(github_username: str):
    """
    Get verification status for a user
    
    - **github_username**: GitHub username
    """
    
    if github_username in user_verifications:
        return VerificationStatus(**user_verifications[github_username])
    
    return VerificationStatus(is_verified=False)


@router.get("/github/repos/{username}", response_model=GitHubUserReposResponse)
async def get_github_repositories(username: str, max_repos: int = 10):
    """
    Get user's GitHub repositories
    
    - **username**: GitHub username
    - **max_repos**: Maximum number of repositories to fetch (default: 10)
    """
    
    try:
        github_service = GitHubService()
        repos = github_service.get_user_repositories(username, max_repos)
        
        repo_infos = [
            GitHubRepoInfo(
                name=repo['name'],
                full_name=repo['full_name'],
                description=repo['description'],
                language=repo['language'],
                stars=repo['stars'],
                forks=repo['forks'],
                url=repo['url']
            )
            for repo in repos
        ]
        
        return GitHubUserReposResponse(
            username=username,
            repositories=repo_infos
        )
        
    except ValueError as ve:
        raise HTTPException(status_code=404, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching repositories: {str(e)}")


@router.delete("/reset/{github_username}")
async def reset_verification(github_username: str):
    """
    Reset verification status for a user (for testing purposes)
    
    - **github_username**: GitHub username
    """
    
    if github_username in user_verifications:
        del user_verifications[github_username]
        return {"message": f"Verification reset for {github_username}"}
    
    return {"message": f"No verification found for {github_username}"}


@router.get("/health")
async def verification_health_check():
    """Check if verification service is available"""
    try:
        verification_service = VerificationService()
        return {
            "status": "ok",
            "service": "verification",
            "active_sessions": len(verification_sessions),
            "verified_users": len(user_verifications)
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}
