from fastapi import FastAPI

from app.api.v1.routers import items
from app.core.config import settings

app = FastAPI(title=settings.project_name)


@app.get("/health", tags=["health"], summary="Service health check")
def health_check():
    return {"status": "ok", "environment": settings.environment}


app.include_router(items.router, prefix="/api/v1")
