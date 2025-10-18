# Backend Service

This backend uses [FastAPI](https://fastapi.tiangolo.com/) to provide API endpoints for the Kabel Hackathon project.

## Features
- FastAPI application with a modular structure (routers, services, schemas).
- Environment-based settings using Pydantic models.
- Health check endpoint for readiness probes.
- Example items router with basic CRUD scaffold.

## Getting Started

### 1. Create a virtual environment
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 2. Install dependencies
```powershell
pip install -e .[dev]
```

### 3. Run the development server
```powershell
uvicorn app.main:app --reload
```

### 4. Run tests
```powershell
pytest
```

The interactive API documentation will be available at:
- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc
