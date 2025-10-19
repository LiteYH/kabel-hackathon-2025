from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.routers import items
from app.core.config import settings
from interview_prep.routers import questions
from interview_prep.routers import coaching
from interview_prep.routers import feedback
from interview_prep.routers import history
from interview_prep.routers import resources
from interview_prep.routers import mock_interview

app = FastAPI(title=settings.project_name)

# Add CORS middleware to allow frontend to call backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["health"], summary="Service health check")
def health_check():
    return {"status": "ok", "environment": settings.environment}


app.include_router(items.router, prefix="/api/v1")
app.include_router(questions.router, prefix="/api/v1/interview-prep")
app.include_router(coaching.router, prefix="/api/v1/interview-prep")
app.include_router(feedback.router, prefix="/api/v1/interview-prep")
app.include_router(history.router, prefix="/api/v1/interview-prep")
app.include_router(resources.router, prefix="/api/v1/interview-prep")
app.include_router(mock_interview.router, prefix="/api/v1/interview-prep")
