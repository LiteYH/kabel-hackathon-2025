# Kabel Career Platform - Backend

This backend uses [FastAPI](https://fastapi.tiangolo.com/) to provide API endpoints for the Kabel Hackathon project.

## Features
- FastAPI application with a modular structure (routers, services, schemas)
- Environment-based settings using Pydantic models
- Health check endpoint for readiness probes
- Example items router with basic CRUD scaffold
- RESTful API architecture

## Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

## Getting Started

### 1. Create a Virtual Environment (Recommended)

```powershell
python -m venv .venv
```

### 2. Activate the Virtual Environment

**Important:** Always activate the virtual environment before running the backend!

```powershell
.\.venv\Scripts\Activate.ps1
```

You should see `(.venv)` at the beginning of your terminal prompt.

### 3. Install Dependencies

Option A - Using requirements.txt:
```powershell
pip install -r requirements.txt
```

Option B - Using pyproject.toml (development mode):
```powershell
pip install -e .[dev]
```

### 4. Run the Development Server

**Make sure the virtual environment is activated first!**

From the backend directory:
```powershell
python main.py
```

Or using uvicorn directly:
```powershell
uvicorn main:app --reload
```

### 5. Access the API

The server will start on:
- **API Base URL:** [http://127.0.0.1:8000](http://127.0.0.1:8000)
- **Swagger UI (Interactive Docs):** [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **ReDoc (Alternative Docs):** [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

## Available Endpoints

- `GET /` - Root endpoint with welcome message
- `GET /health` - Health check endpoint
- `GET /api/v1/items` - Get all items
- `POST /api/v1/items` - Create a new item

## Testing

Run tests using pytest:
```powershell
pytest
```

## Project Structure

```
backend/
├── app/
│   ├── api/          # API routes and endpoints
│   ├── core/         # Core configuration
│   ├── schemas/      # Pydantic models
│   └── services/     # Business logic
├── main.py           # Application entry point
├── requirements.txt  # Production dependencies
└── pyproject.toml    # Project metadata and dev dependencies
```

## Development

The server runs with auto-reload enabled, so any changes to the code will automatically restart the server.

## Environment Variables

Create a `.env` file in the backend directory to configure environment-specific settings (if needed).

## Troubleshooting

If you encounter issues:
1. Make sure you're in the backend directory
2. Verify Python version: `python --version`
3. Check if all dependencies are installed: `pip list`
4. Ensure no other service is using port 8000
