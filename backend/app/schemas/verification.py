from pydantic import BaseModel, Field
from typing import List, Optional


class ProjectInfo(BaseModel):
    """Information about a project from resume"""
    name: str
    source: str = "resume"  # "resume" or "github"


class MCQOption(BaseModel):
    """Single MCQ option"""
    text: str
    index: int


class MCQQuestion(BaseModel):
    """Single MCQ question"""
    id: int
    question: str
    options: List[str]
    difficulty: str
    points: int


class MCQQuestionWithAnswer(BaseModel):
    """MCQ question with correct answer (internal use)"""
    question: str
    options: List[str]
    correct_answer: int
    difficulty: str
    points: int


class ResumeUploadResponse(BaseModel):
    """Response after resume upload"""
    message: str
    projects_found: List[str]
    github_username: Optional[str] = None


class MCQGenerationRequest(BaseModel):
    """Request to generate MCQ questions"""
    github_username: str = Field(..., min_length=1, description="GitHub username")
    project_name: str = Field(..., min_length=1, description="Project name from GitHub")
    num_questions: int = Field(default=10, ge=5, le=20, description="Number of questions to generate")


class MCQGenerationResponse(BaseModel):
    """Response with generated MCQ questions"""
    session_id: str
    questions: List[MCQQuestion]
    total_points: int
    project_name: str
    github_username: str


class MCQAnswer(BaseModel):
    """User's answer to a single question"""
    question_id: int
    selected_answer: int = Field(..., ge=0, le=3, description="Selected option index (0-3)")


class MCQSubmissionRequest(BaseModel):
    """Request to submit MCQ answers"""
    session_id: str
    answers: List[MCQAnswer]


class MCQSubmissionResponse(BaseModel):
    """Response after MCQ submission"""
    score: int
    total_points: int
    percentage: float
    is_verified: bool
    correct_answers: int
    total_questions: int
    message: str


class VerificationStatus(BaseModel):
    """User verification status"""
    is_verified: bool
    score: Optional[int] = None
    total_points: Optional[int] = None
    percentage: Optional[float] = None
    verified_at: Optional[str] = None
    github_username: Optional[str] = None
    project_name: Optional[str] = None


class GitHubRepoInfo(BaseModel):
    """GitHub repository information"""
    name: str
    full_name: str
    description: str
    language: Optional[str]
    stars: int
    forks: int
    url: str


class GitHubUserReposResponse(BaseModel):
    """Response with user's GitHub repositories"""
    username: str
    repositories: List[GitHubRepoInfo]
