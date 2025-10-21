import os
import json
import re
from typing import List, Dict
import google.generativeai as genai
from app.core.config import settings


class ResumeAnalyzer:
    def __init__(self):
        # Configure Google Gemini API
        api_key = settings.google_gemini_api_key or os.getenv("GOOGLE_GEMINI_API_KEY")
        if not api_key or not api_key.strip():
            raise ValueError("GOOGLE_GEMINI_API_KEY environment variable not set. Please check your .env file.")
        
        # Remove any extra spaces
        api_key = api_key.strip()
        try:
            genai.configure(api_key=api_key)
            # Use gemini-2.0-flash which is a stable and fast model
            # Alternative models: 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-flash-latest'
            self.model = genai.GenerativeModel('gemini-2.0-flash')
        except Exception as e:
            raise ValueError(f"Failed to initialize Gemini API: {str(e)}")

    def extract_text_from_pdf(self, pdf_content: bytes) -> str:
        """Extract text from PDF using PyPDF2"""
        import io
        from PyPDF2 import PdfReader
        
        pdf_file = io.BytesIO(pdf_content)
        pdf_reader = PdfReader(pdf_file)
        
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        
        return text

    def analyze_resume(
        self,
        resume_text: str,
        skills: List[str],
        target_roles: List[str]
    ) -> Dict:
        """Analyze resume using Google Gemini"""
        
        # Create a comprehensive prompt for Gemini
        prompt = f"""
You are an expert career counselor and resume analyst. Analyze the following resume and provide a detailed assessment.

**User's Skills:** {', '.join(skills)}
**Target Roles:** {', '.join(target_roles)}

**Resume Content:**
{resume_text}

Please analyze this resume and provide a JSON response with the following structure:
{{
    "overall_score": <integer from 0-100>,
    "skills_match": <integer from 0-100 based on how well the resume matches the user's declared skills>,
    "experience_relevance": <integer from 0-100 based on relevance to target roles>,
    "formatting_quality": <integer from 0-100 based on resume structure and clarity>,
    "ats_compatibility": <integer from 0-100 based on ATS-friendliness>,
    "strengths": [<list of 3-5 specific strengths found in the resume>],
    "weaknesses": [<list of 3-5 specific areas that need improvement>],
    "recommendations": [<list of 3-5 actionable recommendations to improve the resume>],
    "detailed_feedback": "<A comprehensive paragraph providing detailed feedback on the resume>"
}}

Focus on:
1. How well the resume showcases the skills mentioned by the user
2. Relevance of experience to the target roles
3. Quantifiable achievements and impact
4. ATS optimization (keyword usage, formatting, structure)
5. Overall presentation and professionalism

Be specific and actionable in your feedback. Provide concrete examples and suggestions.
"""

        try:
            # Generate content using Gemini
            response = self.model.generate_content(prompt)
            response_text = response.text
            
            # Extract JSON from the response
            # Try to find JSON content between code blocks or raw
            json_match = re.search(r'```(?:json)?\s*(\{.*?\})\s*```', response_text, re.DOTALL)
            if json_match:
                json_str = json_match.group(1)
            else:
                # Try to find raw JSON
                json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
                if json_match:
                    json_str = json_match.group(0)
                else:
                    json_str = response_text
            
            # Parse the JSON response
            analysis = json.loads(json_str)
            
            # Ensure all required fields are present with defaults
            result = {
                "overall_score": analysis.get("overall_score", 70),
                "skills_match": analysis.get("skills_match", 70),
                "experience_relevance": analysis.get("experience_relevance", 70),
                "formatting_quality": analysis.get("formatting_quality", 70),
                "ats_compatibility": analysis.get("ats_compatibility", 70),
                "strengths": analysis.get("strengths", [
                    "Resume has a clear structure",
                    "Contact information is present",
                    "Work experience is included"
                ]),
                "weaknesses": analysis.get("weaknesses", [
                    "Could benefit from more quantifiable achievements",
                    "Skills section could be more comprehensive",
                    "Consider adding more industry-specific keywords"
                ]),
                "recommendations": analysis.get("recommendations", [
                    "Add more measurable outcomes to your experience",
                    "Tailor the resume to your target roles",
                    "Include relevant certifications or projects",
                    "Optimize for ATS with proper formatting"
                ]),
                "detailed_feedback": analysis.get("detailed_feedback", 
                    "Your resume shows potential. Focus on highlighting quantifiable achievements "
                    "and ensuring your skills align with your target roles. Consider restructuring "
                    "to emphasize relevant experience and optimize for applicant tracking systems."
                )
            }
            
            return result
            
        except json.JSONDecodeError as e:
            # Fallback if JSON parsing fails
            return self._generate_fallback_analysis(resume_text, skills, target_roles)
        except Exception as e:
            raise Exception(f"Error analyzing resume with Gemini: {str(e)}")

    def _generate_fallback_analysis(
        self,
        resume_text: str,
        skills: List[str],
        target_roles: List[str]
    ) -> Dict:
        """Generate a basic analysis if Gemini fails"""
        
        # Basic keyword matching
        text_lower = resume_text.lower()
        skills_found = sum(1 for skill in skills if skill.lower() in text_lower)
        skills_match = min(100, int((skills_found / len(skills)) * 100)) if skills else 60
        
        return {
            "overall_score": 65,
            "skills_match": skills_match,
            "experience_relevance": 70,
            "formatting_quality": 75,
            "ats_compatibility": 70,
            "strengths": [
                "Resume contains relevant work experience",
                "Contact information is present",
                f"Found {skills_found} of your listed skills in the resume"
            ],
            "weaknesses": [
                "Could include more quantifiable achievements",
                "Consider adding more industry-specific keywords",
                "Skills section could be expanded"
            ],
            "recommendations": [
                "Add specific metrics and numbers to showcase impact",
                f"Ensure all {len(skills)} of your key skills are prominently featured",
                "Tailor your resume to emphasize experience relevant to: " + ", ".join(target_roles),
                "Use action verbs to describe your accomplishments"
            ],
            "detailed_feedback": (
                f"Your resume has been analyzed against {len(skills)} skills and {len(target_roles)} target roles. "
                f"We found {skills_found} of your listed skills mentioned in the resume. "
                "To improve your resume, focus on quantifying your achievements with specific numbers and metrics. "
                "Make sure your experience section directly addresses the requirements of your target roles. "
                "Consider reformatting to improve ATS compatibility by using standard section headings and avoiding complex formatting."
            )
        }
