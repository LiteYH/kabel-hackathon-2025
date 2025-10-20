# 📁 Project Structure - Transparency Features

## Complete File Tree

```
kabel-hackathon-2025/
│
├── 📄 QUICKSTART.md                          ← START HERE! Quick setup guide
├── 📄 TRANSPARENCY_README.md                 ← Detailed documentation
├── 📄 IMPLEMENTATION_SUMMARY.md              ← What was built
│
├── 🔧 backend/
│   ├── 📄 .env                               ← ⚙️ Configure API keys here
│   ├── 📄 requirements.txt                   ← 📦 Updated with new packages
│   │
│   ├── app/
│   │   ├── 📄 main.py                        ← ✏️ Modified: Added CORS + router
│   │   │
│   │   ├── api/v1/routers/
│   │   │   ├── 📄 items.py                   ← Existing
│   │   │   └── 📄 transparency.py            ← ✨ NEW: API endpoints
│   │   │
│   │   ├── schemas/
│   │   │   ├── 📄 item.py                    ← Existing
│   │   │   └── 📄 transparency.py            ← ✨ NEW: Response models
│   │   │
│   │   └── transparency/
│   │       ├── 📄 candidate.json             ← 📝 Customize candidate profile
│   │       ├── 📄 roles.json                 ← 📝 Customize available roles
│   │       ├── 📄 cert_validation.py         ← ✏️ Modified: Fixed imports
│   │       ├── 📄 transparency.py            ← Existing: Role matching
│   │       │
│   │       └── utils/
│   │           ├── 📄 __init__.py            ← ✨ NEW
│   │           ├── 📄 file_utils.py          ← ✏️ Modified: Completed logic
│   │           ├── 📄 tavily_utils.py        ← Existing: Web scraping
│   │           └── 📄 quiz_utils.py          ← Existing: Quiz generation
│   │
│   └── tests/
│       ├── 📄 __init__.py                    ← ✨ NEW
│       └── 📄 test_transparency.py           ← ✨ NEW: Test script
│
└── 🎨 frontend/
    ├── app/
    │   ├── transparency/                      ← ✨ NEW FOLDER
    │   │   ├── cert-validation/
    │   │   │   └── 📄 page.tsx               ← ✨ NEW: Certificate page
    │   │   │
    │   │   └── role-match/
    │   │       └── 📄 page.tsx               ← ✨ NEW: Role matching page
    │   │
    │   ├── interview-prep/                    ← Existing
    │   ├── mentors/                           ← Existing
    │   ├── recommendations/                   ← Existing
    │   └── showcase/                          ← Existing
    │
    └── components/
        └── 📄 navigation.tsx                  ← ✏️ Modified: Added nav links
```

## Legend

- 📄 File
- 📁 Folder
- ✨ NEW - Newly created
- ✏️ Modified - Existing file that was changed
- 📦 Dependencies
- ⚙️ Configuration
- 📝 Data file (can be customized)

## Key Files to Know

### Backend

| File | Purpose | Action Needed |
|------|---------|---------------|
| `backend/.env` | API keys configuration | ⚠️ **Add your API keys** |
| `backend/requirements.txt` | Python dependencies | Run `pip install -r requirements.txt` |
| `backend/app/main.py` | FastAPI app entry point | No action needed |
| `backend/app/api/v1/routers/transparency.py` | API endpoints | No action needed |
| `backend/app/schemas/transparency.py` | Data models | No action needed |
| `backend/app/transparency/candidate.json` | User profile | 📝 Customize if desired |
| `backend/app/transparency/roles.json` | Available jobs | 📝 Customize if desired |

### Frontend

| File | Purpose | Action Needed |
|------|---------|---------------|
| `frontend/app/transparency/cert-validation/page.tsx` | Certificate page | No action needed |
| `frontend/app/transparency/role-match/page.tsx` | Role match page | No action needed |
| `frontend/components/navigation.tsx` | Navigation bar | No action needed |

### Documentation

| File | Purpose | When to Read |
|------|---------|--------------|
| `QUICKSTART.md` | Setup guide | 🏁 Read FIRST |
| `TRANSPARENCY_README.md` | Detailed docs | When you need details |
| `IMPLEMENTATION_SUMMARY.md` | What was built | For overview |
| `PROJECT_STRUCTURE.md` | This file | For navigation |

## Directory Purposes

### `/backend/app/api/v1/routers/`
**Contains:** API route handlers
**New file:** `transparency.py` - 3 endpoints for transparency features

### `/backend/app/schemas/`
**Contains:** Pydantic models for request/response validation
**New file:** `transparency.py` - 4 models for API contracts

### `/backend/app/transparency/`
**Contains:** Core transparency logic
**Key files:**
- `cert_validation.py` - Main agent for certificate processing
- `transparency.py` - Role matching logic
- `candidate.json` - User profile data
- `roles.json` - Available job roles

### `/backend/app/transparency/utils/`
**Contains:** Utility functions
**Files:**
- `file_utils.py` - PDF reading & field detection
- `tavily_utils.py` - Web scraping via Tavily
- `quiz_utils.py` - Quiz generation with LLM

### `/backend/tests/`
**Contains:** Test scripts
**New file:** `test_transparency.py` - Automated tests

### `/frontend/app/transparency/`
**Contains:** Transparency feature pages
**New folder with 2 pages:**
- `cert-validation/` - Certificate upload & quiz display
- `role-match/` - Role recommendations display

## URLs and Endpoints

### Frontend Pages
```
http://localhost:3000/                              → Dashboard
http://localhost:3000/transparency/cert-validation  → Certificate Validation ✨
http://localhost:3000/transparency/role-match       → Role Matching ✨
```

### Backend API
```
http://localhost:8000/docs                                    → API Documentation
http://localhost:8000/health                                  → Health Check
http://localhost:8000/api/v1/transparency/validate-certificate ✨
http://localhost:8000/api/v1/transparency/role-match           ✨
http://localhost:8000/api/v1/transparency/submit-quiz          ✨
```

## Local Storage Keys

### Browser Storage (Frontend)
```javascript
localStorage.getItem("certQuizzes")    // Quiz history
localStorage.getItem("quizAnswers")    // User answers
localStorage.getItem("roleAnalyses")   // Role match history
```

## Configuration Files

### Backend Environment (`.env`)
```env
GOOGLE_API_KEY=your_key_here
GEMINI_API_KEY=your_key_here
TAVILY_API_KEY=your_key_here
```

### Candidate Profile (`candidate.json`)
```json
{
  "name": "Alex",
  "skills": ["python", "sql"]
}
```

### Available Roles (`roles.json`)
```json
[
  {
    "title": "Data Scientist",
    "skills": ["python", "sql", "statistics"]
  }
]
```

## Quick Navigation

### To Start the App
1. 📂 Open terminal in `backend/`
2. ⚙️ Configure `.env` with API keys
3. 📦 Run `pip install -r requirements.txt`
4. 🚀 Run `uvicorn app.main:app --reload --port 8000`
5. 📂 Open new terminal in `frontend/`
6. 🚀 Run `pnpm dev`
7. 🌐 Visit `http://localhost:3000`

### To Test Features
1. 🌐 Visit `http://localhost:3000/transparency/cert-validation`
2. 📝 Enter certificate description or upload PDF
3. ⏳ Wait for quiz generation (10-20 seconds)
4. 📋 View and save quiz
5. 🌐 Visit `http://localhost:3000/transparency/role-match`
6. 👀 View AI role recommendations

### To Customize
1. 📝 Edit `backend/app/transparency/candidate.json` for user profile
2. 📝 Edit `backend/app/transparency/roles.json` for job roles
3. 📝 Edit `backend/app/transparency/utils/file_utils.py` for more fields

## File Count Summary

**Total new files created:** 10
**Total files modified:** 5
**Total documentation files:** 4

### Breakdown by Type
- Python files: 5 new, 3 modified
- TypeScript/TSX files: 2 new, 1 modified
- JSON files: 0 new, 0 modified (already existed)
- Documentation: 4 new
- Configuration: 0 new, 1 modified (requirements.txt)

## Important Notes

⚠️ **Before running:**
- Install all Python dependencies
- Configure API keys in `.env`
- Make sure ports 8000 and 3000 are available

✅ **After setup:**
- Backend must be running for frontend to work
- Quiz generation takes 10-20 seconds (normal)
- All data saved to browser local storage (no database)

🎯 **For production:**
- Add database integration
- Implement authentication
- Add rate limiting
- Use environment-specific configs

---

**Need help?** Check `QUICKSTART.md` for step-by-step instructions!
