from pydantic import BaseModel
from typing import List


class ResumeAnalysisRequest(BaseModel):
    skills: List[str]
    target_roles: List[str]


class ResumeScore(BaseModel):
    overall_score: int
    strengths: List[str]
    weaknesses: List[str]
    recommendations: List[str]
    skills_match: int
    experience_relevance: int
    formatting_quality: int
    ats_compatibility: int
    detailed_feedback: str
