from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from app.services.showcase import ShowcaseService
from app.schemas.showcase import VideoAnalysisResponse
from typing import Optional

router = APIRouter(prefix="/showcase", tags=["showcase"])
showcase_service = ShowcaseService()


# ============== OPTION 1: RECORD ON-THE-SPOT ==============

@router.post("/recording/start")
async def start_recording(user_id: str, recording_type: str = "video"):
    """
    Start a new recording session (for on-the-spot recording)
    
    Use this when user clicks "Start Recording" button
    Frontend will record locally and upload later
    
    Args:
        user_id: User identifier
        recording_type: Type of recording (video/audio/screen)
    
    Returns:
        session_id: Use this to upload the recorded video later
    """
    try:
        session = showcase_service.start_recording_session(user_id, recording_type)
        return {
            "success": True,
            "session_id": session["session_id"],
            "status": session["status"],
            "created_at": session["created_at"],
            "message": "Recording session started. Record your video and upload it."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/recording/{session_id}/upload-and-analyze", response_model=VideoAnalysisResponse)
async def upload_recorded_video(
    session_id: str,
    file: UploadFile = File(...),
    analysis_prompt: Optional[str] = Form(
        "Analyze this interview video. Provide feedback on presentation skills, "
        "body language, clarity, and professional demeanor. Give specific actionable suggestions."
    )
):
    """
    Upload a recorded video and analyze it with Google Gemini
    
    Use this after recording is complete (when user clicks "Stop & Upload")
    
    Flow:
    1. Receives the recorded video blob from frontend
    2. Saves to temporary storage
    3. Uploads to Google Gemini
    4. Analyzes with AI
    5. Cleans up temporary files
    6. Returns analysis results
    
    Args:
        session_id: Session ID from /recording/start
        file: Video file (webm, mp4, etc.)
        analysis_prompt: Custom prompt for AI analysis
    
    Returns:
        Analysis results from Google Gemini
    """
    try:
        # Validate file type - accept base types and with codecs
        base_content_type = file.content_type.split(';')[0].strip() if file.content_type else ""
        allowed_types = ["video/mp4", "video/webm", "video/quicktime", "video/x-matroska"]
        if base_content_type not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail=f"File type '{base_content_type}' not supported. Use mp4, webm, or mov."
            )
        
        # Read file content
        file_content = await file.read()
        
        # Validate file size (max 50MB for demo, adjust as needed)
        max_size = 50 * 1024 * 1024  # 50MB
        if len(file_content) > max_size:
            raise HTTPException(
                status_code=400,
                detail=f"File too large. Maximum size is {max_size / (1024*1024)}MB"
            )
        
        # Process: Upload to Gemini → Analyze → Cleanup
        result = await showcase_service.process_video_with_session(
            session_id=session_id,
            file_content=file_content,
            filename=file.filename,
            analysis_prompt=analysis_prompt
        )
        
        return VideoAnalysisResponse(
            session_id=session_id,
            status="completed",
            analysis=result["analysis"],
            suggestions=result.get("suggestions"),
            structured_analysis=result.get("structured_analysis"),
            message="Video analyzed successfully!"
        )
        
    except ValueError as ve:
        raise HTTPException(status_code=404, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing video: {str(e)}")


# ============== OPTION 2: UPLOAD PRE-RECORDED VIDEO ==============

@router.post("/video/upload-and-analyze", response_model=VideoAnalysisResponse)
async def upload_existing_video(
    file: UploadFile = File(...),
    user_id: str = Form(...),
    analysis_prompt: Optional[str] = Form(
        "Analyze this interview video. Provide feedback on presentation skills, "
        "body language, clarity, and professional demeanor. Give specific actionable suggestions."
    )
):
    """
    Upload a pre-recorded video file and analyze it
    
    Use this when user has an existing video file to upload
    No need to call /recording/start first
    
    Flow:
    1. Receives video file
    2. Creates new session automatically
    3. Uploads to Google Gemini
    4. Analyzes with AI
    5. Cleans up temporary files
    6. Returns analysis results
    
    Args:
        file: Video file to upload
        user_id: User identifier
        analysis_prompt: Custom prompt for AI analysis
    
    Returns:
        Analysis results from Google Gemini
    """
    try:
        # Validate file type - accept base types and with codecs
        base_content_type = file.content_type.split(';')[0].strip() if file.content_type else ""
        allowed_types = ["video/mp4", "video/webm", "video/quicktime", "video/x-matroska"]
        if base_content_type not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail=f"File type '{base_content_type}' not supported. Use mp4, webm, or mov."
            )
        
        # Read file content
        file_content = await file.read()
        
        # Validate file size
        max_size = 50 * 1024 * 1024  # 50MB
        if len(file_content) > max_size:
            raise HTTPException(
                status_code=400,
                detail=f"File too large. Maximum size is {max_size / (1024*1024)}MB"
            )
        
        # Process complete workflow
        result = await showcase_service.process_video_complete(
            file_content=file_content,
            filename=file.filename,
            user_id=user_id,
            analysis_prompt=analysis_prompt
        )
        
        return VideoAnalysisResponse(
            session_id=result["session_id"],
            status="completed",
            analysis=result["analysis"],
            suggestions=result.get("suggestions"),
            structured_analysis=result.get("structured_analysis"),
            message="Video uploaded and analyzed successfully!"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing video: {str(e)}")


# ============== UTILITY ENDPOINTS ==============

@router.get("/recording/{session_id}/status")
async def get_recording_status(session_id: str):
    """
    Check the status of a recording session
    
    Useful for tracking progress during long uploads/analysis
    
    Args:
        session_id: Session ID to check
    
    Returns:
        Current status and details of the session
    """
    try:
        session = showcase_service.get_recording_session(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        return {
            "session_id": session_id,
            "status": session["status"],
            "created_at": session["created_at"],
            "has_analysis": session.get("analysis") is not None,
            "file_url": session.get("file_url")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/recording/{session_id}")
async def delete_recording_session(session_id: str):
    """
    Delete a recording session and cleanup files
    
    Use this to manually cleanup if needed
    (Automatic cleanup happens after analysis)
    
    Args:
        session_id: Session ID to delete
    
    Returns:
        Confirmation of deletion
    """
    try:
        success = await showcase_service.cleanup_temp_files(session_id)
        if not success:
            raise HTTPException(status_code=404, detail="Session not found")
        
        return {
            "success": True,
            "message": "Session deleted and files cleaned up"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))