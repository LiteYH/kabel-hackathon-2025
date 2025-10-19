#!/usr/bin/env python3
"""
Simple FastAPI server runner
Just run: python main.py
"""

if __name__ == "__main__":
    import uvicorn
    
    print("🚀 Starting Kabel Interview Prep Backend...")
    print("📍 Server will be available at: http://localhost:8000")
    print("📚 API docs at: http://localhost:8000/docs")
    print("❤️  Health check at: http://localhost:8000/health")
    print("🎯 Question Bank API at: http://localhost:8000/api/v1/interview-prep/questions")
    print("\nPress Ctrl+C to stop the server\n")
    
    # Use import string for proper reload functionality
    uvicorn.run(
        "app.main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,  # Auto-reload on code changes
        log_level="info"
    )