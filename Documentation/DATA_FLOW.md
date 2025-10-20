# 🔄 Data Flow Diagrams

## Feature 1: Certificate Validation & Quiz Generation

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                               │
│  (http://localhost:3000/transparency/cert-validation)               │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
                    ┌──────────┴──────────┐
                    │  Choose Input Method │
                    └──────────┬──────────┘
                               │
          ┌────────────────────┼────────────────────┐
          │                    │                    │
          ▼                    ▼                    ▼
    ┌─────────┐         ┌──────────┐        ┌───────────┐
    │  Text   │   OR    │   PDF    │   OR   │   Both    │
    │ Descrip │         │  Upload  │        │           │
    └────┬────┘         └─────┬────┘        └─────┬─────┘
         │                    │                    │
         └────────────────────┼────────────────────┘
                              │
                              ▼
         ┌────────────────────────────────────────┐
         │    POST /api/v1/transparency/          │
         │      validate-certificate              │
         │                                        │
         │  FormData:                             │
         │  - cert_file (optional)                │
         │  - cert_description (optional)         │
         └─────────────────┬──────────────────────┘
                           │
                           ▼
         ┌─────────────────────────────────────┐
         │   BACKEND: transparency.py          │
         │   (API Router Handler)              │
         └─────────────────┬───────────────────┘
                           │
                           ▼
         ┌─────────────────────────────────────┐
         │   Save temporary file (if PDF)      │
         └─────────────────┬───────────────────┘
                           │
                           ▼
         ┌─────────────────────────────────────┐
         │   AGENT: cert_validation.py         │
         │   run_agent()                       │
         └─────────────────┬───────────────────┘
                           │
                           ▼
         ┌─────────────────────────────────────┐
         │   STEP 1: file_utils.py             │
         │   read_and_validate_certificate()   │
         │                                     │
         │   - Extract text from PDF/desc      │
         │   - Detect field (keywords)         │
         │   - Return: is_valid, field         │
         └─────────────────┬───────────────────┘
                           │
                    Is Valid?
                    │     │
                NO ◄─┘     └─► YES
                │              │
                ▼              ▼
         ┌────────┐    ┌──────────────────────┐
         │ Return │    │  STEP 2: tavily_utils│
         │  Error │    │  fetch_field_knowledge│
         └────────┘    │                      │
                       │  - Web scraping      │
                       │  - Gather knowledge  │
                       └──────────┬───────────┘
                                  │
                                  ▼
                       ┌──────────────────────┐
                       │  STEP 3: quiz_utils  │
                       │  generate_quiz()     │
                       │                      │
                       │  - LLM (Gemini)      │
                       │  - Generate questions│
                       │  - Format output     │
                       └──────────┬───────────┘
                                  │
                                  ▼
                       ┌──────────────────────┐
                       │  Return Quiz String  │
                       └──────────┬───────────┘
                                  │
                                  ▼
         ┌─────────────────────────────────────┐
         │   RESPONSE: CertValidationResponse  │
         │   {                                 │
         │     success: true,                  │
         │     quiz: "Q1: ...\nQ2: ...",       │
         │     message: "Success"              │
         │   }                                 │
         └─────────────────┬───────────────────┘
                           │
                           ▼
         ┌─────────────────────────────────────┐
         │   FRONTEND: Display Quiz            │
         │   - Show formatted questions        │
         │   - Allow answer input              │
         │   - Save to localStorage            │
         └─────────────────────────────────────┘
                           │
                           ▼
         ┌─────────────────────────────────────┐
         │   localStorage.setItem(             │
         │     "certQuizzes",                  │
         │     JSON.stringify([...])           │
         │   )                                 │
         └─────────────────────────────────────┘
```

## Feature 2: Role Matching Analysis

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                               │
│    (http://localhost:3000/transparency/role-match)                  │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
                               │ Page loads →
                               │ Auto-trigger API call
                               │
                               ▼
         ┌────────────────────────────────────────┐
         │    GET /api/v1/transparency/           │
         │         role-match                     │
         └─────────────────┬──────────────────────┘
                           │
                           ▼
         ┌─────────────────────────────────────┐
         │   BACKEND: transparency.py          │
         │   (API Router Handler)              │
         └─────────────────┬───────────────────┘
                           │
                           ▼
         ┌─────────────────────────────────────┐
         │   CORE: transparency.py             │
         │   generate_analysis()               │
         └─────────────────┬───────────────────┘
                           │
                           ▼
         ┌─────────────────────────────────────┐
         │   Read candidate.json               │
         │   {                                 │
         │     "name": "Alex",                 │
         │     "skills": ["python", "sql"]     │
         │   }                                 │
         └─────────────────┬───────────────────┘
                           │
                           ▼
         ┌─────────────────────────────────────┐
         │   Read roles.json                   │
         │   [                                 │
         │     {                               │
         │       "title": "Data Scientist",    │
         │       "skills": ["python", "sql",   │
         │                  "statistics"]      │
         │     }                               │
         │   ]                                 │
         └─────────────────┬───────────────────┘
                           │
                           ▼
         ┌─────────────────────────────────────┐
         │   Build Prompt                      │
         │   "The candidate Alex has skills:   │
         │    [python, sql].                   │
         │    Here are job roles: [...]        │
         │    Which role suits best and why?"  │
         └─────────────────┬───────────────────┘
                           │
                           ▼
         ┌─────────────────────────────────────┐
         │   LLM (Google Gemini)               │
         │   gemini-2.5-flash                  │
         │                                     │
         │   - Analyze skills                  │
         │   - Match with roles                │
         │   - Generate explanation            │
         └─────────────────┬───────────────────┘
                           │
                           ▼
         ┌─────────────────────────────────────┐
         │   RESPONSE: RoleMatchResponse       │
         │   {                                 │
         │     success: true,                  │
         │     analysis: "Based on your        │
         │                skills...",          │
         │     message: "Analysis completed"   │
         │   }                                 │
         └─────────────────┬───────────────────┘
                           │
                           ▼
         ┌─────────────────────────────────────┐
         │   FRONTEND: Display Analysis        │
         │   - Show candidate profile          │
         │   - Display AI recommendations      │
         │   - Show skill match indicators     │
         │   - Save to localStorage            │
         └─────────────────────────────────────┘
                           │
                           ▼
         ┌─────────────────────────────────────┐
         │   localStorage.setItem(             │
         │     "roleAnalyses",                 │
         │     JSON.stringify([...])           │
         │   )                                 │
         └─────────────────────────────────────┘
```

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│                    (Next.js / React)                             │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Pages:                                                 │    │
│  │  - /transparency/cert-validation                        │    │
│  │  - /transparency/role-match                             │    │
│  │                                                         │    │
│  │  State Management: React useState                       │    │
│  │  Storage: Browser localStorage                          │    │
│  └────────────────────────────────────────────────────────┘    │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           │ HTTP Requests
                           │ (fetch API)
                           │
┌──────────────────────────▼──────────────────────────────────────┐
│                      CORS MIDDLEWARE                             │
│               (Allow localhost:3000/3001)                        │
└──────────────────────────┬──────────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────────┐
│                    BACKEND API                                   │
│                  (FastAPI / Python)                              │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Routers:                                              │    │
│  │  - POST /api/v1/transparency/validate-certificate      │    │
│  │  - GET  /api/v1/transparency/role-match               │    │
│  │  - POST /api/v1/transparency/submit-quiz              │    │
│  │                                                        │    │
│  │  Schemas:                                             │    │
│  │  - CertValidationResponse                             │    │
│  │  - RoleMatchResponse                                  │    │
│  └────────────────────────────────────────────────────────┘    │
└──────────────────────────┬──────────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────────┐
│                  TRANSPARENCY MODULE                             │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Core Logic:                                           │    │
│  │  - cert_validation.py (Agent orchestration)            │    │
│  │  - transparency.py (Role matching)                     │    │
│  │                                                        │    │
│  │  Utils:                                               │    │
│  │  - file_utils.py (PDF + validation)                   │    │
│  │  - tavily_utils.py (Web scraping)                     │    │
│  │  - quiz_utils.py (Quiz generation)                    │    │
│  │                                                        │    │
│  │  Data:                                                │    │
│  │  - candidate.json (User profile)                      │    │
│  │  - roles.json (Available roles)                       │    │
│  └────────────────────────────────────────────────────────┘    │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                ┌──────────┴──────────┐
                │                     │
                ▼                     ▼
┌─────────────────────┐   ┌─────────────────────┐
│   External APIs     │   │   External APIs     │
│                     │   │                     │
│  Google Gemini AI   │   │   Tavily Search     │
│  (LLM)              │   │   (Web Scraping)    │
│                     │   │                     │
│  - Quiz generation  │   │  - Knowledge fetch  │
│  - Role analysis    │   │  - Current trends   │
└─────────────────────┘   └─────────────────────┘
```

## Data Storage Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                   BROWSER LOCAL STORAGE                          │
│                  (No Database - MVP)                             │
│                                                                  │
│  Key: "certQuizzes"                                             │
│  Value: [                                                        │
│    {                                                            │
│      timestamp: "2025-10-20T12:00:00Z",                        │
│      method: "description" | "file",                            │
│      quiz: "Q1: ...\nQ2: ..."                                  │
│    }                                                            │
│  ]                                                              │
│                                                                  │
│  Key: "quizAnswers"                                             │
│  Value: [                                                        │
│    {                                                            │
│      timestamp: "2025-10-20T12:00:00Z",                        │
│      quiz: "Preview...",                                        │
│      answers: { ... }                                           │
│    }                                                            │
│  ]                                                              │
│                                                                  │
│  Key: "roleAnalyses"                                            │
│  Value: [                                                        │
│    {                                                            │
│      timestamp: "2025-10-20T12:00:00Z",                        │
│      analysis: "Based on your skills..."                        │
│    }                                                            │
│  ]                                                              │
└─────────────────────────────────────────────────────────────────┘
```

## API Request/Response Flow

### Certificate Validation

**Request:**
```http
POST http://localhost:8000/api/v1/transparency/validate-certificate
Content-Type: multipart/form-data

FormData:
- cert_file: <PDF file> (optional)
- cert_description: "AWS Certified..." (optional)
```

**Response:**
```json
{
  "success": true,
  "quiz": "Q1: What is AWS Lambda?\nA) ...\nB) ...\nC) ...\nD) ...\nAnswer: A\n\nQ2: ...",
  "message": "Quiz generated successfully"
}
```

### Role Matching

**Request:**
```http
GET http://localhost:8000/api/v1/transparency/role-match
```

**Response:**
```json
{
  "success": true,
  "analysis": "Based on your skills in Python and SQL, you would be an excellent fit for the Data Scientist role. Here's why:\n\n1. Python is a core requirement...\n2. SQL expertise is essential...\n\nYou might want to learn statistics to further strengthen your profile.",
  "message": "Role matching analysis completed"
}
```

## Technology Stack Flow

```
USER
  ↓
[Browser] - Chrome/Firefox/Edge
  ↓
[Next.js 14] - React Framework
  ↓
[TypeScript] - Type Safety
  ↓
[Tailwind CSS + shadcn/ui] - Styling
  ↓
[Fetch API] - HTTP Requests
  ↓
[CORS] - Security Layer
  ↓
[FastAPI] - Python Web Framework
  ↓
[Pydantic] - Data Validation
  ↓
[LangChain] - AI Orchestration
  ↓
┌────────────────┬────────────────┐
│                │                │
[Google Gemini]  [Tavily API]    [PyPDF2]
LLM              Web Scraping     PDF Processing
```

## Timing Diagram (Certificate Validation)

```
User           Frontend        Backend         Tavily          Gemini
  │               │               │               │               │
  │──Submit───────>│               │               │               │
  │               │               │               │               │
  │               │──POST API────>│               │               │
  │               │               │               │               │
  │               │               │──Validate─────>│               │
  │               │               │               │               │
  │               │               │<─Knowledge────│               │
  │               │               │   (2-5s)      │               │
  │               │               │               │               │
  │               │               │──Generate Quiz────────────────>│
  │               │               │               │               │
  │               │               │<─Quiz─────────────────────────│
  │               │               │   (5-10s)     │               │
  │               │               │               │               │
  │               │<─Response─────│               │               │
  │               │   (JSON)      │               │               │
  │               │               │               │               │
  │<─Display Quiz─│               │               │               │
  │               │               │               │               │
  │──Save Answers>│               │               │               │
  │               │               │               │               │
  │               │──localStorage─>│               │               │
  │               │               │               │               │

Total Time: ~10-20 seconds
```

## Error Handling Flow

```
┌─────────────────────┐
│  User Input         │
└──────────┬──────────┘
           │
           ▼
┌────────────────────────┐
│  Validation            │
│  - Has input?          │
│  - Valid format?       │
└──────────┬─────────────┘
           │
      Is Valid?
      │     │
   NO │     │ YES
      │     │
      ▼     ▼
┌──────┐  ┌──────────────────┐
│ Show │  │  Process Request │
│Error │  └────────┬─────────┘
└──────┘           │
                   ▼
            ┌──────────────┐
            │  Try/Catch   │
            └──────┬───────┘
                   │
              Success?
              │     │
           NO │     │ YES
              │     │
              ▼     ▼
         ┌──────┐  ┌──────────┐
         │ HTTP │  │ Return   │
         │ 500  │  │ Success  │
         │Error │  │ Response │
         └──────┘  └──────────┘
                        │
                        ▼
                   ┌──────────┐
                   │ Display  │
                   │  Result  │
                   └──────────┘
```

---

These diagrams show the complete data flow through the transparency features!
