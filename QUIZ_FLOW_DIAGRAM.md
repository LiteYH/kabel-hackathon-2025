# Interactive Quiz - Visual Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                     CERTIFICATE VALIDATION PAGE                     │
└─────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
                    ┌──────────────────────────┐
                    │  Upload Certificate or   │
                    │  Provide Description     │
                    └──────────────────────────┘
                                   │
                                   ▼
                    ┌──────────────────────────┐
                    │  POST /validate-cert     │
                    │  Backend Process:        │
                    │  1. Extract field        │
                    │  2. Tavily research      │
                    │  3. Generate quiz (LLM)  │
                    └──────────────────────────┘
                                   │
                                   ▼
                    ┌──────────────────────────┐
                    │  Receive QuizData JSON   │
                    │  { questions: [...] }    │
                    └──────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────┐
│                          QUIZ CARD COMPONENT                        │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────┐   │
│  │  Question 1 of 5              ●●●○○                       │   │
│  │                                                             │   │
│  │  What is the primary benefit of using AWS Lambda?         │   │
│  │                                                             │   │
│  │  ┌─────────────────────────────────────────────────┐      │   │
│  │  │ ● Serverless computing with automatic scaling   │      │   │
│  │  └─────────────────────────────────────────────────┘      │   │
│  │  ┌─────────────────────────────────────────────────┐      │   │
│  │  │ ○ Manual server management                      │      │   │
│  │  └─────────────────────────────────────────────────┘      │   │
│  │  ┌─────────────────────────────────────────────────┐      │   │
│  │  │ ○ Fixed pricing model                           │      │   │
│  │  └─────────────────────────────────────────────────┘      │   │
│  │  ┌─────────────────────────────────────────────────┐      │   │
│  │  │ ○ Limited programming language support          │      │   │
│  │  └─────────────────────────────────────────────────┘      │   │
│  │                                                             │   │
│  │  [Previous]                    [Submit Answer]             │   │
│  └───────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                   │
                        User clicks Submit Answer
                                   │
                                   ▼
                    ┌──────────────────────────┐
                    │  POST /validate-answer   │
                    │  Send:                   │
                    │  - question              │
                    │  - userAnswer            │
                    │  - correctAnswer         │
                    │  - explanation           │
                    └──────────────────────────┘
                                   │
                         LLM analyzes answer
                                   │
                                   ▼
                    ┌──────────────────────────┐
                    │  Receive Validation      │
                    │  { isCorrect, feedback } │
                    └──────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       FEEDBACK DISPLAY                              │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────┐   │
│  │  ✓ Correct! 🎉                                            │   │
│  │                                                             │   │
│  │  Excellent! You correctly identified that AWS Lambda's    │   │
│  │  main advantage is serverless computing with automatic    │   │
│  │  scaling. This means you don't have to manage servers.    │   │
│  │                                                             │   │
│  │  [Previous]                    [Next Question]             │   │
│  └───────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                   │
                        Repeat for all 5 questions
                                   │
                                   ▼
                    ┌──────────────────────────┐
                    │  All questions answered  │
                    │  Click "View Results"    │
                    └──────────────────────────┘
                                   │
                                   ▼
                    ┌──────────────────────────┐
                    │  POST /quiz-summary      │
                    │  Send:                   │
                    │  - field                 │
                    │  - questionsData[]       │
                    └──────────────────────────┘
                                   │
                      LLM generates summary
                                   │
                                   ▼
                    ┌──────────────────────────┐
                    │  Receive Summary         │
                    │  { score, feedback,      │
                    │    strengths, areas,     │
                    │    recommendations }     │
                    └──────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        RESULTS SUMMARY                              │
│                                                                     │
│                             🏆                                      │
│                     Quiz Complete! 🎉                               │
│                                                                     │
│                            80%                                      │
│                       4 out of 5 correct                            │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────┐   │
│  │  Overall Feedback                                          │   │
│  │  Great job! You demonstrated solid understanding of AWS   │   │
│  │  fundamentals. Your knowledge of serverless computing and  │   │
│  │  security practices is particularly strong.                │   │
│  └───────────────────────────────────────────────────────────┘   │
│                                                                     │
│  ✓ Strengths                                                       │
│    • Strong grasp of serverless computing concepts                 │
│    • Good understanding of security best practices                 │
│                                                                     │
│  ✗ Areas to Improve                                                │
│    • Review database service options                               │
│    • Study networking configurations                               │
│                                                                     │
│  💡 Recommendations                                                 │
│    Focus on hands-on practice with AWS database services like     │
│    RDS and DynamoDB. Consider completing AWS tutorials on VPC     │
│    networking.                                                     │
│                                                                     │
│  Question Breakdown:                                               │
│  Q1: ✓ Excellent understanding of Lambda                          │
│  Q2: ✓ Correct identification of S3 use cases                     │
│  Q3: ✗ Review RDS vs DynamoDB differences                         │
│  Q4: ✓ Good grasp of IAM principles                               │
│  Q5: ✓ Strong knowledge of VPC basics                             │
└─────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
                    ┌──────────────────────────┐
                    │  Save to localStorage    │
                    │  "quizResults"           │
                    └──────────────────────────┘
```

## Data Flow Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Frontend   │────▶│   Backend    │────▶│  Gemini LLM  │
│              │     │   FastAPI    │     │              │
│  React/Next  │◀────│   Routers    │◀────│   AI Model   │
└──────────────┘     └──────────────┘     └──────────────┘
       │                    │                     │
       │                    │                     │
       ▼                    ▼                     ▼
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│ localStorage │     │  Pydantic    │     │   Tavily     │
│  - results   │     │   Models     │     │   Search     │
│  - history   │     │  - QuizData  │     │   API        │
└──────────────┘     └──────────────┘     └──────────────┘
```

## Component Hierarchy

```
CertValidationPage
├── Tabs (Upload Method Selector)
│   ├── TabsContent (Description)
│   │   └── Textarea
│   └── TabsContent (File Upload)
│       └── Input[type=file]
├── Button (Generate Quiz)
├── QuizCard ⭐ NEW
│   ├── CardHeader
│   │   ├── Badge (Question X of 5)
│   │   └── Progress Dots
│   ├── CardContent
│   │   ├── Question Text
│   │   ├── MCQ Options (4x)
│   │   │   └── Option Button with Icons
│   │   └── Feedback Card (conditional)
│   │       ├── CheckCircle/XCircle Icon
│   │       └── Feedback Text
│   └── CardFooter
│       ├── Previous Button
│       └── Submit/Next Button
├── Results Summary (conditional) ⭐ NEW
│   ├── Score Display
│   ├── Overall Feedback
│   ├── Strengths List
│   ├── Areas to Improve List
│   ├── Recommendations
│   └── Question Breakdown
└── QuizHistory
    └── History Items
```

## State Management Flow

```
Quiz Generation:
  isLoading ──▶ success ──▶ quizData populated ──▶ QuizCard renders

Quiz Taking:
  selectedAnswer ──▶ isValidating ──▶ feedback populated ──▶ results updated

Quiz Completion:
  isComplete ──▶ isLoadingSummary ──▶ summary populated ──▶ Summary displays
```

## API Endpoints Summary

```
┌────────────────────────────────────────────────────────────────┐
│                      Backend API Routes                        │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  POST /api/v1/transparency/validate-certificate               │
│  ├─ Input: FormData (cert_file OR cert_description)          │
│  ├─ Process: Research + Generate Quiz                        │
│  └─ Output: QuizData (structured JSON)                       │
│                                                                │
│  POST /api/v1/transparency/validate-answer                    │
│  ├─ Input: { question, userAnswer, correctAnswer, ...}       │
│  ├─ Process: LLM validates and generates feedback            │
│  └─ Output: { isCorrect, feedback }                          │
│                                                                │
│  POST /api/v1/transparency/quiz-summary                       │
│  ├─ Input: { field, questionsData[] }                        │
│  ├─ Process: LLM analyzes performance                        │
│  └─ Output: { score, feedback, strengths, recommendations }  │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

## Key Features Visualization

```
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│  Card-Based UI  │  │  LLM Validation │  │ Personalized    │
│                 │  │                 │  │ Feedback        │
│  ┌───────────┐  │  │  User Answer    │  │                 │
│  │Question 1 │  │  │       ↓         │  │ "Great job!     │
│  │           │──┼──┼─▶ Gemini LLM    │  │  Your answer    │
│  │  [A][B]   │  │  │       ↓         │  │  shows deep     │
│  │  [C][D]   │  │  │  Validation     │──┼─▶ understanding"│
│  │           │  │  │       +         │  │                 │
│  └───────────┘  │  │   Feedback      │  │ ✓ Strengths     │
│                 │  │                 │  │ ⚠ Improvements  │
│  ● ● ○ ○ ○      │  │                 │  │ 💡 Suggestions  │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```
