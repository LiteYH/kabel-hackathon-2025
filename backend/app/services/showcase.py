import os
import uuid
import json
from google import genai
from google.genai import types
from datetime import datetime
from pathlib import Path
from typing import Dict, Optional
from app.core.config import settings
from app.schemas.showcase import StructuredVideoAnalysis, Suggestion, AreaForImprovement, Strength


class ShowcaseService:
    def __init__(self):
        # Initialize Gemini client with new SDK
        self.client = genai.Client(api_key=settings.GOOGLE_API_KEY)
        
        # Storage for tracking sessions
        self.recording_sessions: Dict[str, dict] = {}
        
        # Create temp directory if it doesn't exist
        self.temp_dir = Path(settings.UPLOAD_DIR)
        self.temp_dir.mkdir(exist_ok=True)

    # ============== SESSION MANAGEMENT ==============
    
    def start_recording_session(self, user_id: str, recording_type: str) -> dict:
        """Create a new recording session for on-the-spot recording"""
        session_id = str(uuid.uuid4())
        session = {
            "session_id": session_id,
            "user_id": user_id,
            "recording_type": recording_type,
            "status": "started",
            "created_at": datetime.utcnow(),
            "file_url": None,
            "temp_path": None,
            "gemini_file": None,
            "analysis": None
        }
        self.recording_sessions[session_id] = session
        return session
    
    def get_recording_session(self, session_id: str) -> Optional[dict]:
        """Retrieve session information"""
        return self.recording_sessions.get(session_id)

    # ============== VIDEO PROCESSING ==============
    
    async def save_temp_video(self, session_id: str, file_content: bytes, filename: str) -> str:
        """Save uploaded video to temporary storage"""
        session = self.recording_sessions.get(session_id)
        if not session:
            raise ValueError("Session not found")
        
        # Generate unique filename
        file_extension = Path(filename).suffix or ".webm"
        temp_filename = f"{session_id}{file_extension}"
        temp_path = self.temp_dir / temp_filename
        
        # Write file to disk
        with open(temp_path, "wb") as f:
            f.write(file_content)
        
        # Update session
        session["temp_path"] = str(temp_path)
        session["file_url"] = str(temp_path)
        session["status"] = "uploaded"
        session["original_filename"] = filename
        
        return str(temp_path)
    
    async def upload_to_gemini(self, session_id: str) -> dict:
        """Upload the temporary file to Google Gemini"""
        session = self.recording_sessions.get(session_id)
        if not session:
            raise ValueError("Session not found")
        
        temp_path = session.get("temp_path")
        if not temp_path or not os.path.exists(temp_path):
            raise ValueError("Video file not found")
        
        session["status"] = "uploading"
        
        # Upload file to Gemini using new SDK
        print(f"Uploading {temp_path} to Gemini...")
        gemini_file = self.client.files.upload(
            file=temp_path,
            config=types.UploadFileConfig(
                display_name=session.get("original_filename", "video.mp4")
            )
        )
        
        # Wait for file to be processed
        print("Waiting for Gemini to process file...")
        import time
        while gemini_file.state == "PROCESSING":
            time.sleep(2)
            gemini_file = self.client.files.get(name=gemini_file.name)
        
        if gemini_file.state == "FAILED":
            session["status"] = "failed"
            raise ValueError("Gemini failed to process the file")
        
        # Store Gemini file reference
        session["gemini_file"] = gemini_file
        session["status"] = "gemini_uploaded"
        
        return {
            "name": gemini_file.name,
            "uri": gemini_file.uri,
            "state": gemini_file.state
        }
    
    async def analyze_video(self, session_id: str, prompt: str) -> dict:
        """Use Gemini to analyze the video with structured output"""
        session = self.recording_sessions.get(session_id)
        if not session or not session.get("gemini_file"):
            raise ValueError("Video not uploaded to Gemini")
        
        gemini_file = session["gemini_file"]
        session["status"] = "analyzing"
        
        # Define the structured response schema
        response_schema = {
            "type": "object",
            "properties": {
                "summary": {
                    "type": "string",
                    "description": "Brief 2-3 sentence overview of the video content and performance"
                },
                "strengths": {
                    "type": "array",
                    "description": "List of things done well in the video",
                    "items": {
                        "type": "object",
                        "properties": {
                            "aspect": {"type": "string", "description": "Strength aspect name"},
                            "description": {"type": "string", "description": "Description of what was done well"}
                        },
                        "required": ["aspect", "description"]
                    }
                },
                "areas_for_improvement": {
                    "type": "array",
                    "description": "List of areas that need work",
                    "items": {
                        "type": "object",
                        "properties": {
                            "area": {"type": "string", "description": "Name of the area needing improvement"},
                            "description": {"type": "string", "description": "Brief explanation of why this needs improvement"}
                        },
                        "required": ["area", "description"]
                    }
                },
                "actionable_suggestions": {
                    "type": "array",
                    "description": "Detailed, actionable suggestions grouped by category",
                    "items": {
                        "type": "object",
                        "properties": {
                            "category": {"type": "string", "description": "Category of the suggestion"},
                            "title": {"type": "string", "description": "Brief title of the suggestion"},
                            "description": {"type": "string", "description": "Detailed actionable description"}
                        },
                        "required": ["category", "title", "description"]
                    }
                },
                "overall_score": {
                    "type": "integer",
                    "description": "Overall performance score out of 10",
                    "minimum": 1,
                    "maximum": 10
                }
            },
            "required": ["summary", "strengths", "areas_for_improvement", "actionable_suggestions"]
        }
        
        # Create comprehensive analysis prompt
        analysis_prompt = f"""
{prompt}

Please analyze this video presentation/pitch/interview performance comprehensively.

Focus on the following aspects:
- **Presentation Skills**: Clarity, organization, and flow of content
- **Body Language**: Posture, gestures, eye contact, and facial expressions
- **Vocal Delivery**: Tone, pace, volume, articulation, and use of pauses
- **Confidence**: Overall demeanor and self-assurance
- **Engagement**: Ability to capture and maintain attention
- **Professional Presence**: Overall professional appearance and behavior
- **Content Quality**: Relevance, accuracy, and value of the message

Provide:
1. A concise summary of the overall performance
2. Specific strengths demonstrated in the video
3. Clear areas that need improvement
4. Detailed, actionable suggestions organized by category (e.g., "Vocal Delivery", "Body Language", "Content Structure")
5. An overall performance score from 1-10

Be constructive, specific, and encouraging. Focus on actionable feedback that the person can implement immediately.
"""
        
        # Generate content using structured output
        print("Analyzing video with Gemini (structured output)...")
        
        try:
            response = self.client.models.generate_content(
                model='gemini-2.0-flash-exp',
                contents=[gemini_file, analysis_prompt],
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=response_schema
                )
            )
            
            # Parse the JSON response
            structured_data = json.loads(response.text)
            
            # Validate and create structured analysis
            structured_analysis = StructuredVideoAnalysis(**structured_data)
            
            # Also create a formatted text version for backward compatibility
            analysis_text = self._format_structured_analysis(structured_analysis)
            
            # Extract simple suggestions list for backward compatibility
            suggestions = [
                f"{s.category}: {s.title} - {s.description}" 
                for s in structured_analysis.actionable_suggestions
            ]
            
            # Update session
            session["analysis"] = analysis_text
            session["suggestions"] = suggestions
            session["structured_analysis"] = structured_analysis.dict()
            session["status"] = "completed"
            
            return {
                "analysis": analysis_text,
                "suggestions": suggestions,
                "structured_analysis": structured_analysis.dict()
            }
            
        except Exception as e:
            print(f"Error in structured analysis: {e}")
            # Fallback to unstructured analysis if structured fails
            return await self._analyze_video_fallback(session_id, prompt)
    
    def _format_structured_analysis(self, analysis: StructuredVideoAnalysis) -> str:
        """Convert structured analysis to readable text format"""
        parts = []
        
        # Summary
        parts.append("## Summary\n")
        parts.append(f"{analysis.summary}\n")
        
        # Overall Score
        if analysis.overall_score:
            parts.append(f"\n**Overall Score: {analysis.overall_score}/10**\n")
        
        # Strengths
        parts.append("\n## Strengths\n")
        for strength in analysis.strengths:
            parts.append(f"- **{strength.aspect}**: {strength.description}\n")
        
        # Areas for Improvement
        parts.append("\n## Areas for Improvement\n")
        for area in analysis.areas_for_improvement:
            parts.append(f"- **{area.area}**: {area.description}\n")
        
        # Actionable Suggestions
        parts.append("\n## Actionable Suggestions\n")
        current_category = None
        for suggestion in analysis.actionable_suggestions:
            if suggestion.category != current_category:
                current_category = suggestion.category
                parts.append(f"\n### {current_category}\n")
            parts.append(f"- **{suggestion.title}**: {suggestion.description}\n")
        
        return "".join(parts)
    
    async def _analyze_video_fallback(self, session_id: str, prompt: str) -> dict:
        """Fallback to unstructured analysis if structured fails"""
        session = self.recording_sessions.get(session_id)
        gemini_file = session["gemini_file"]
        
        analysis_prompt = f"""
{prompt}

Please provide a detailed analysis with the following structure:

1. **Summary**: Brief overview of the video content
2. **Strengths**: What was done well
3. **Areas for Improvement**: Specific aspects to work on
4. **Actionable Suggestions**: Clear, practical steps to improve

Focus on:
- Presentation skills and clarity
- Body language and confidence
- Communication effectiveness
- Professional demeanor
- Any technical content accuracy (if applicable)
"""
        
        print("Analyzing video with Gemini (fallback mode)...")
        response = self.client.models.generate_content(
            model='gemini-2.0-flash-exp',
            contents=[gemini_file, analysis_prompt]
        )
        
        analysis_text = response.text
        
        # Try to extract suggestions (simple parsing)
        suggestions = []
        if "Actionable Suggestions" in analysis_text or "Suggestions" in analysis_text:
            lines = analysis_text.split('\n')
            in_suggestions = False
            for line in lines:
                if "Suggestions" in line or "actionable" in line.lower():
                    in_suggestions = True
                    continue
                if in_suggestions and line.strip().startswith(('-', '•', '*', '1.', '2.', '3.')):
                    suggestions.append(line.strip().lstrip('-•*123456789. '))
        
        session["analysis"] = analysis_text
        session["suggestions"] = suggestions
        session["status"] = "completed"
        
        return {
            "analysis": analysis_text,
            "suggestions": suggestions,
            "structured_analysis": None
        }
    
    async def cleanup_temp_files(self, session_id: str) -> bool:
        """Clean up temporary files"""
        session = self.recording_sessions.get(session_id)
        if not session:
            return False
        
        # Delete local temporary file
        temp_path = session.get("temp_path")
        if temp_path and os.path.exists(temp_path):
            try:
                os.remove(temp_path)
                print(f"Deleted temp file: {temp_path}")
            except Exception as e:
                print(f"Error deleting temp file: {e}")
        
        # Optionally delete from Gemini
        gemini_file = session.get("gemini_file")
        if gemini_file:
            try:
                self.client.files.delete(name=gemini_file.name)
                print(f"Deleted Gemini file: {gemini_file.name}")
            except Exception as e:
                print(f"Could not delete Gemini file: {e}")
        
        session["status"] = "cleaned_up"
        return True

    # ============== COMPLETE WORKFLOWS ==============
    
    async def process_video_with_session(
        self,
        session_id: str,
        file_content: bytes,
        filename: str,
        analysis_prompt: str
    ) -> dict:
        """
        Complete workflow for on-the-spot recording:
        User already has a session from /recording/start
        """
        try:
            # Step 1: Save temporarily
            await self.save_temp_video(session_id, file_content, filename)
            
            # Step 2: Upload to Gemini
            await self.upload_to_gemini(session_id)
            
            # Step 3: Analyze
            result = await self.analyze_video(session_id, analysis_prompt)
            
            # Step 4: Cleanup
            await self.cleanup_temp_files(session_id)
            
            return result
        
        except Exception as e:
            # Cleanup on error
            await self.cleanup_temp_files(session_id)
            raise e
    
    async def process_video_complete(
        self,
        file_content: bytes,
        filename: str,
        user_id: str,
        analysis_prompt: str
    ) -> dict:
        """
        Complete workflow for pre-recorded video upload:
        Create session → Upload → Analyze → Cleanup
        """
        # Create a new session
        session = self.start_recording_session(user_id, "video")
        session_id = session["session_id"]
        
        try:
            # Process the video
            result = await self.process_video_with_session(
                session_id, file_content, filename, analysis_prompt
            )
            
            result["session_id"] = session_id
            return result
        
        except Exception as e:
            # Cleanup on error
            await self.cleanup_temp_files(session_id)
            raise e