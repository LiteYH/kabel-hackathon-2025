import os
import json
import re
from typing import List, Dict, Tuple
import google.generativeai as genai
from PyPDF2 import PdfReader
import io
from app.core.config import settings
from app.services.github_service import GitHubService


class VerificationService:
    def __init__(self):
        """Initialize verification service with Gemini AI"""
        api_key = settings.google_gemini_api_key or os.getenv("GOOGLE_GEMINI_API_KEY")
        if not api_key or not api_key.strip():
            raise ValueError("GOOGLE_GEMINI_API_KEY environment variable not set")
        
        api_key = api_key.strip()
        try:
            genai.configure(api_key=api_key)
            self.model = genai.GenerativeModel('gemini-2.0-flash')
        except Exception as e:
            raise ValueError(f"Failed to initialize Gemini API: {str(e)}")
        
        self.github_service = GitHubService()
    
    def extract_text_from_pdf(self, pdf_content: bytes) -> str:
        """Extract text from PDF using pypdf"""
        try:
            pdf_file = io.BytesIO(pdf_content)
            pdf_reader = PdfReader(pdf_file)
            
            text = ""
            for page in pdf_reader.pages:
                text += page.extract_text() + "\n"
            
            return text
        except Exception as e:
            raise Exception(f"Failed to extract text from PDF: {str(e)}")
    
    def extract_project_names(self, resume_text: str) -> List[str]:
        """
        Extract project names from resume using Gemini AI
        
        Args:
            resume_text: Extracted text from resume PDF
            
        Returns:
            List of project names found in resume
        """
        prompt = f"""
Analyze the following resume and extract all project names mentioned.
Look for sections like "Projects", "Personal Projects", "Portfolio", etc.

Resume Content:
{resume_text}

Return ONLY a JSON array of project names, for example:
["Project Name 1", "Project Name 2", "Project Name 3"]

If no projects are found, return an empty array: []

Do not include any other text, just the JSON array.
"""
        
        try:
            response = self.model.generate_content(prompt)
            response_text = response.text.strip()
            
            # Extract JSON array from response
            json_match = re.search(r'\[.*?\]', response_text, re.DOTALL)
            if json_match:
                projects = json.loads(json_match.group(0))
                return projects if isinstance(projects, list) else []
            
            return []
            
        except Exception as e:
            print(f"Error extracting project names: {str(e)}")
            # Fallback: simple pattern matching
            return self._fallback_extract_projects(resume_text)
    
    def _fallback_extract_projects(self, resume_text: str) -> List[str]:
        """Fallback method to extract project names using regex patterns"""
        projects = []
        lines = resume_text.split('\n')
        
        # Look for common project section headers
        in_project_section = False
        for i, line in enumerate(lines):
            line_lower = line.lower().strip()
            
            if any(keyword in line_lower for keyword in ['project', 'portfolio', 'personal work']):
                in_project_section = True
                continue
            
            if in_project_section:
                # Stop at next major section
                if any(keyword in line_lower for keyword in ['experience', 'education', 'skills', 'certification']):
                    in_project_section = False
                    continue
                
                # Extract project name (typically bold or title-case at start of line)
                if line.strip() and len(line.strip()) > 3 and len(line.strip()) < 100:
                    # Simple heuristic: if line starts with capital and has reasonable length
                    if line.strip()[0].isupper():
                        projects.append(line.strip())
        
        return projects[:10]  # Limit to 10 projects
    
    def generate_mcq_questions(
        self,
        github_username: str,
        project_name: str,
        num_questions: int = 10
    ) -> List[Dict]:
        """
        Generate MCQ questions based on GitHub project
        
        Args:
            github_username: GitHub username
            project_name: Name of the project repository
            num_questions: Number of questions to generate
            
        Returns:
            List of MCQ question dictionaries
        """
        try:
            # Get repository details
            repo_details = self.github_service.get_repository_details(github_username, project_name)
        except Exception as e:
            raise ValueError(f"Could not fetch repository details: {str(e)}")
        
        # If README is empty, use basic info
        if not repo_details['readme'] or len(repo_details['readme'].strip()) < 50:
            repo_details['readme'] = f"A {repo_details['description']} project using {', '.join(repo_details['languages'][:3])}"
        
        prompt = f"""
You are a technical interviewer. Based on the following GitHub project information, generate {num_questions} multiple-choice questions to verify that the candidate actually worked on this project.

Project Information:
- Name: {repo_details['name']}
- Description: {repo_details['description']}
- Languages: {', '.join(repo_details['languages'])}
- Topics: {', '.join(repo_details['topics'])}
- README (first 2000 chars): {repo_details['readme']}

Generate questions that:
1. Test understanding of the project's purpose and architecture
2. Ask about specific technologies and languages used
3. Probe knowledge of implementation details that would only be known to someone who worked on it
4. Include questions about challenges and design decisions
5. Mix difficulty levels (easy, medium, hard)

CRITICAL FORMATTING RULES:
- Return ONLY valid JSON - no markdown, no code blocks, no explanations
- Use double quotes for ALL strings
- NO trailing commas anywhere
- Ensure all JSON is properly closed
- correct_answer MUST be 0, 1, 2, or 3 (the index of correct option)
- Each question must have exactly 4 options

Generate {num_questions} questions in this EXACT format:
[
  {{"question": "What is the primary purpose of this project?", "options": ["Option A", "Option B", "Option C", "Option D"], "correct_answer": 0, "difficulty": "easy", "points": 8}},
  {{"question": "Which technology is used in this project?", "options": ["Option A", "Option B", "Option C", "Option D"], "correct_answer": 1, "difficulty": "medium", "points": 10}}
]

Points distribution: easy=8, medium=10, hard=12 (total should be around 100)
Make questions specific to THIS project, not generic programming questions.
"""
        
        max_retries = 3
        last_error = None
        
        for attempt in range(max_retries):
            try:
                # Configure generation settings for better JSON output
                generation_config = {
                    'temperature': 0.3,  # Lower temperature for more consistent output
                    'top_p': 0.8,
                    'top_k': 40,
                }
                
                response = self.model.generate_content(prompt, generation_config=generation_config)
                response_text = response.text.strip()
                
                print(f"\n=== Attempt {attempt + 1} ===")
                print(f"Raw AI Response (first 500 chars): {response_text[:500]}")
                
                # Remove markdown code blocks if present
                response_text = re.sub(r'```json\s*', '', response_text)
                response_text = re.sub(r'```\s*', '', response_text)
                response_text = response_text.strip()
                
                # Extract JSON array from response (greedy match to get entire array)
                json_match = re.search(r'\[\s*\{.*\}\s*\]', response_text, re.DOTALL)
                if json_match:
                    json_str = json_match.group(0)
                    
                    # Aggressive JSON cleanup
                    # Remove comments (both // and /* */)
                    json_str = re.sub(r'//.*?\n', '\n', json_str)
                    json_str = re.sub(r'/\*.*?\*/', '', json_str, flags=re.DOTALL)
                    
                    # Fix common JSON issues
                    json_str = json_str.replace("'", '"')  # Replace single quotes
                    json_str = re.sub(r',(\s*[}\]])', r'\1', json_str)  # Remove trailing commas
                    json_str = re.sub(r'(\w+):', r'"\1":', json_str)  # Quote unquoted keys
                    # Fix incorrectly quoted keys (revert over-quoting)
                    json_str = re.sub(r'""(\w+)"":', r'"\1":', json_str)
                    
                    print(f"Cleaned JSON (first 500 chars): {json_str[:500]}")
                    
                    try:
                        questions = json.loads(json_str)
                    except json.JSONDecodeError as je:
                        print(f"JSON Parse Error (attempt {attempt + 1}): {je}")
                        print(f"Error at position {je.pos}")
                        print(f"Context around error: {json_str[max(0, je.pos-50):min(len(json_str), je.pos+50)]}")
                        
                        # Last resort: try to manually fix the specific error
                        if "Expecting ',' delimiter" in str(je):
                            # Try to add missing commas between objects
                            json_str = re.sub(r'\}\s*\{', '},{', json_str)
                        
                        # Try parsing again
                        questions = json.loads(json_str)
                    
                    # Validate and normalize questions
                    validated_questions = []
                    for q in questions:
                        if self._validate_question(q):
                            validated_questions.append(q)
                        else:
                            print(f"Invalid question structure: {q}")
                    
                    if validated_questions:
                        print(f"Successfully generated {len(validated_questions)} valid questions")
                        return validated_questions[:num_questions]
                    else:
                        last_error = "No valid questions generated by AI"
                        if attempt < max_retries - 1:
                            print(f"Attempt {attempt + 1} failed: {last_error}. Retrying...")
                            continue
                else:
                    last_error = "Could not find JSON array in AI response"
                    print(f"Attempt {attempt + 1} failed: {last_error}")
                    print(f"Response text (first 300 chars): {response_text[:300]}")
                    if attempt < max_retries - 1:
                        print("Retrying...")
                        continue
                
            except json.JSONDecodeError as je:
                last_error = f"Failed to parse AI response as JSON: {str(je)}"
                print(f"Attempt {attempt + 1} failed: {last_error}")
                if attempt < max_retries - 1:
                    print("Retrying...")
                    continue
            except Exception as e:
                last_error = f"Error generating MCQ questions: {str(e)}"
                print(f"Attempt {attempt + 1} failed: {last_error}")
                import traceback
                print(traceback.format_exc())
                if attempt < max_retries - 1:
                    print("Retrying...")
                    continue
        
        # All retries failed
        print(f"All {max_retries} attempts failed. Last error: {last_error}")
        raise Exception(last_error or "Failed to generate questions after multiple attempts")
    
    def _validate_question(self, question: Dict) -> bool:
        """Validate that a question has all required fields"""
        required_fields = ['question', 'options', 'correct_answer', 'difficulty', 'points']
        
        if not all(field in question for field in required_fields):
            return False
        
        if not isinstance(question['options'], list) or len(question['options']) != 4:
            return False
        
        if not isinstance(question['correct_answer'], int) or question['correct_answer'] not in [0, 1, 2, 3]:
            return False
        
        if question['difficulty'] not in ['easy', 'medium', 'hard']:
            return False
        
        return True
    
    def calculate_score(self, questions: List[Dict], user_answers: List[int]) -> Tuple[int, int]:
        """
        Calculate user's score based on their answers
        
        Args:
            questions: List of question dictionaries
            user_answers: List of user's answer indices
            
        Returns:
            Tuple of (score, total_points)
        """
        if len(questions) != len(user_answers):
            raise ValueError("Number of answers must match number of questions")
        
        score = 0
        total_points = sum(q['points'] for q in questions)
        
        for question, user_answer in zip(questions, user_answers):
            if user_answer == question['correct_answer']:
                score += question['points']
        
        return score, total_points
    
    def is_verified(self, score: int, total_points: int, threshold: float = 0.5) -> bool:
        """
        Check if user is verified based on score
        
        Args:
            score: User's score
            total_points: Total possible points
            threshold: Minimum percentage required (default 70%)
            
        Returns:
            True if user is verified
        """
        if total_points == 0:
            return False
        
        percentage = score / total_points
        return percentage >= threshold
