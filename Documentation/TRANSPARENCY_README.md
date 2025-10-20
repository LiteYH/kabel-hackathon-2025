# Transparency Feature - MVP Documentation

## Overview
This implementation adds two main transparency features to the application:

### 1. Certificate Validation & Quiz Generation
- Users can upload PDF certificates or provide text descriptions
- AI agent validates the certificate and identifies the field
- Tavily API fetches relevant knowledge from the web
- LLM generates a personalized quiz to test understanding
- Interactive quiz with local storage for answers

### 2. Role Matching Analysis
- AI analyzes candidate skills against available job roles
- Provides personalized recommendations explaining role suitability
- Shows skill match percentages
- History tracking with local storage

## Setup Instructions

### Backend Setup

1. **Install Required Packages**
```powershell
cd backend
pip install fastapi uvicorn PyPDF2 python-multipart langchain langchain-google-genai tavily-python python-dotenv
```

2. **Configure Environment Variables**
Create/update `.env` file in `backend/` directory:
```env
GOOGLE_API_KEY=your_google_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
TAVILY_API_KEY=your_tavily_api_key_here
```

3. **Run Backend Server**
```powershell
cd backend
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

1. **Install Dependencies** (if not already done)
```powershell
cd frontend
pnpm install
```

2. **Run Frontend Development Server**
```powershell
cd frontend
pnpm dev
```

The frontend will be available at `http://localhost:3000`

## Features

### Certificate Validation Page (`/transparency/cert-validation`)

**Features:**
- Two input methods:
  - Text description of certificate
  - PDF file upload
- AI-powered field detection (cybersecurity, cloud, data science, etc.)
- Web scraping via Tavily for current knowledge
- LLM-generated quiz with moderate difficulty
- Interactive answer submission
- Local storage for quiz history and answers
- Responsive design with real-time feedback

**User Flow:**
1. Navigate to "Cert Validation" in the nav bar
2. Choose input method (description or PDF)
3. Submit certificate information
4. Review generated quiz
5. (Optional) Save answers locally
6. View quiz history

### Role Match Page (`/transparency/role-match`)

**Features:**
- Auto-loads on page visit
- Displays current candidate profile
- AI analysis of skill-role matching
- Visual skill match indicators
- Available roles overview
- Next steps recommendations
- Analysis history with local storage

**User Flow:**
1. Navigate to "Role Match" in the nav bar
2. View automatic AI analysis
3. Review matched roles and percentages
4. Explore recommendations
5. (Optional) Refresh for updated analysis

## API Endpoints

### POST `/api/v1/transparency/validate-certificate`
Validates certificate and generates quiz.

**Request:**
- `cert_file` (optional): PDF file
- `cert_description` (optional): Text description

**Response:**
```json
{
  "success": true,
  "quiz": "Q1: ...\nQ2: ...",
  "message": "Quiz generated successfully"
}
```

### GET `/api/v1/transparency/role-match`
Gets role matching analysis.

**Response:**
```json
{
  "success": true,
  "analysis": "Based on your skills...",
  "message": "Role matching analysis completed"
}
```

### POST `/api/v1/transparency/submit-quiz` (Optional)
Placeholder for quiz submission validation.

## Data Storage

### Local Storage Structure

**Certificate Quizzes:**
```javascript
localStorage.getItem("certQuizzes")
// Array of: { timestamp, method, quiz }
```

**Quiz Answers:**
```javascript
localStorage.getItem("quizAnswers")
// Array of: { timestamp, quiz, answers }
```

**Role Analyses:**
```javascript
localStorage.getItem("roleAnalyses")
// Array of: { timestamp, analysis }
```

## Customization

### Adding More Certificate Fields
Edit `backend/app/transparency/utils/file_utils.py`:
```python
fields_map = {
    "your_field": ["keyword1", "keyword2"],
    # ... more fields
}
```

### Updating Candidate Profile
Edit `backend/app/transparency/candidate.json`:
```json
{
  "name": "Your Name",
  "skills": ["skill1", "skill2"]
}
```

### Updating Available Roles
Edit `backend/app/transparency/roles.json`:
```json
[
  {
    "title": "Role Name",
    "skills": ["required_skill1", "required_skill2"]
  }
]
```

## Tech Stack

**Backend:**
- FastAPI
- LangChain
- Google Gemini AI
- Tavily API
- PyPDF2

**Frontend:**
- Next.js 14
- React
- TypeScript
- Tailwind CSS
- shadcn/ui components

## Known Limitations (MVP)

1. **No Database:** All data stored in local storage (browser)
2. **Simple Validation:** Basic keyword matching for certificate fields
3. **Static Candidate Data:** Uses hardcoded candidate.json
4. **No Authentication:** Open endpoints
5. **Quiz Scoring:** Not implemented (manual review only)
6. **Rate Limiting:** Not implemented for API calls

## Future Enhancements

- [ ] Database integration for persistent storage
- [ ] Automated quiz scoring and validation
- [ ] User profile management
- [ ] Certificate authenticity verification
- [ ] More sophisticated field detection (ML-based)
- [ ] Real-time skill gap analysis
- [ ] Integration with job boards
- [ ] Certificate storage and management
- [ ] Analytics dashboard
- [ ] Email notifications

## Troubleshooting

**Backend not starting:**
- Check all environment variables are set in `.env`
- Ensure all Python packages are installed
- Verify port 8000 is not in use

**Frontend CORS errors:**
- Ensure backend is running on port 8000
- Check CORS middleware is configured in `app/main.py`

**Quiz not generating:**
- Verify API keys are valid
- Check Tavily API quota
- Review backend logs for errors

**PDF upload failing:**
- Ensure file is valid PDF format
- Check file size (should be reasonable)
- Verify PyPDF2 is installed

## Support

For issues or questions, please check:
1. Backend logs: `uvicorn app.main:app --reload --log-level debug`
2. Frontend console: Browser DevTools
3. API documentation: `http://localhost:8000/docs`
