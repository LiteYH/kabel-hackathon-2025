# 🚀 Quick Start Guide - Transparency Features

## Prerequisites Checklist
- [ ] Python 3.8+ installed
- [ ] Node.js 18+ installed
- [ ] API Keys obtained:
  - [ ] Google/Gemini API Key
  - [ ] Tavily API Key

## Step 1: Backend Setup (5 minutes)

### 1.1 Navigate to backend directory
```powershell
cd C:\Users\Harry\kabel-hackathon-2025\backend
```

### 1.2 Install Python dependencies
```powershell
pip install -r requirements.txt
```

### 1.3 Configure environment variables
Create or update `.env` file in the `backend/` folder:
```env
GOOGLE_API_KEY=your_google_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
TAVILY_API_KEY=your_tavily_api_key_here
```

### 1.4 Test the setup (optional)
```powershell
python tests/test_transparency.py
```

### 1.5 Start the backend server
```powershell
uvicorn app.main:app --reload --port 8000
```

You should see:
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
```

✅ Backend is now running! Leave this terminal open.

## Step 2: Frontend Setup (2 minutes)

### 2.1 Open a NEW terminal and navigate to frontend
```powershell
cd C:\Users\Harry\kabel-hackathon-2025\frontend
```

### 2.2 Install dependencies (if not already done)
```powershell
pnpm install
```

### 2.3 Start the development server
```powershell
pnpm dev
```

You should see:
```
▲ Next.js 14.x.x
- Local:        http://localhost:3000
```

✅ Frontend is now running!

## Step 3: Access the Features

Open your browser and navigate to:

### 🔐 Certificate Validation
**URL:** http://localhost:3000/transparency/cert-validation

**Test it:**
1. Click on "Description" tab
2. Enter: "AWS Certified Solutions Architect covering cloud infrastructure and security"
3. Click "Generate Quiz"
4. Wait 10-15 seconds for the AI to process
5. View your personalized quiz!

### ✨ Role Matching
**URL:** http://localhost:3000/transparency/role-match

**Test it:**
1. Page loads automatically with analysis
2. View AI recommendations for Alex's profile
3. Check skill match percentages
4. Click "Refresh Analysis" to regenerate

## Step 4: Verify Everything Works

### Backend Health Check
Visit: http://localhost:8000/health

Should return:
```json
{"status": "ok", "environment": "development"}
```

### API Documentation
Visit: http://localhost:8000/docs

You should see interactive Swagger UI with all endpoints.

### Test Certificate Validation API
```powershell
# Using curl (if installed)
curl -X POST "http://localhost:8000/api/v1/transparency/validate-certificate" `
  -H "accept: application/json" `
  -H "Content-Type: multipart/form-data" `
  -F "cert_description=AWS Certified Solutions Architect"
```

Or use the Swagger UI at http://localhost:8000/docs

### Test Role Match API
Visit: http://localhost:8000/api/v1/transparency/role-match

Should return JSON with analysis.

## Troubleshooting

### ❌ "Module not found" errors (Backend)
```powershell
cd backend
pip install -r requirements.txt
```

### ❌ "Port already in use" (8000)
```powershell
# Find and kill the process
netstat -ano | findstr :8000
taskkill /PID <PID_NUMBER> /F
```

### ❌ "Port already in use" (3000)
```powershell
# Find and kill the process
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F
```

### ❌ CORS errors in frontend
- Ensure backend is running on port 8000
- Check backend console for error messages
- Verify CORS middleware is enabled in `app/main.py`

### ❌ "API Key not found" errors
- Check `.env` file exists in `backend/` folder
- Verify environment variable names are correct
- Restart the backend server after adding keys

### ❌ Tavily API errors
- Verify your Tavily API key is valid
- Check if you have API quota remaining
- Try with a different certificate field

### ❌ Quiz generation is slow
- Normal! AI processing + web scraping takes 10-20 seconds
- Be patient and wait for the response
- Check backend logs for progress

## What to Customize

### Change Candidate Profile
Edit: `backend/app/transparency/candidate.json`
```json
{
  "name": "Your Name",
  "skills": ["skill1", "skill2", "skill3"]
}
```

### Add More Job Roles
Edit: `backend/app/transparency/roles.json`
```json
[
  {
    "title": "New Role",
    "skills": ["required_skill1", "required_skill2"]
  }
]
```

### Add More Certificate Fields
Edit: `backend/app/transparency/utils/file_utils.py`

Find `fields_map` and add your field:
```python
fields_map = {
    "your_new_field": ["keyword1", "keyword2", "keyword3"],
    # ... existing fields
}
```

## Next Steps

1. ✅ Test certificate validation with both methods (text + PDF)
2. ✅ Test role matching and view recommendations  
3. ✅ Check local storage in browser DevTools
4. ✅ Review quiz history
5. ✅ Experiment with different certificates
6. ✅ Customize candidate profile and roles
7. ✅ Review API documentation at `/docs`

## Need Help?

### Check Logs

**Backend logs:**
- Running in the terminal where you started `uvicorn`
- Add `--log-level debug` for more details

**Frontend logs:**
- Open browser DevTools (F12)
- Check Console tab for errors
- Check Network tab for API calls

### Common Issues

| Issue | Solution |
|-------|----------|
| Quiz not generating | Check Tavily API key and quota |
| CORS errors | Verify backend is running and CORS is configured |
| Slow responses | Normal for AI processing, be patient |
| Invalid certificate | Try different keywords or fields |
| API errors | Check backend logs for details |

## Success Checklist

- [ ] Backend running on port 8000
- [ ] Frontend running on port 3000
- [ ] Certificate validation works with text input
- [ ] Certificate validation works with PDF upload
- [ ] Quiz is generated successfully
- [ ] Role matching analysis displays
- [ ] Navigation links work
- [ ] Local storage saves data
- [ ] Quiz history shows past quizzes

---

**Congratulations!** 🎉 Your transparency features are now live!

For detailed documentation, see: `TRANSPARENCY_README.md`
