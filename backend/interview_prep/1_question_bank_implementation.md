# 1. Question Bank Implementation Guide

## Goal: "LeetCode for Interviews" with CS Field-Specific Questions

Build a curated question bank through web scraping, organized by CS subfields (Full-Stack, IT Management, Backend, Data/ML, etc.) with field-appropriate questions rather than personalized ones.

## Architecture Overview

```
interview_prep/
├── models/
│   └── question_models.py      # Question, Category, ExpectedPoint models
├── schemas/
│   └── question_schemas.py     # Pydantic request/response models  
├── services/
│   ├── question_service.py     # Business logic for question selection
│   └── web_scraper_service.py  # Web scraping for questions by field
└── routers/
    └── questions.py            # API endpoints
```

## Step-by-Step Implementation

### Phase 1: Data Models for CS Field Categories

**Approach**: Define CS field categories that match real job market demands, not personalized to any individual.

**CS Field Categories to Support**:
- **Full-Stack Development**: Framework knowledge, API design, database integration, deployment
- **IT Management/Leadership**: Project management, team coordination, stakeholder communication, process optimization  
- **Backend Engineering**: System design, scalability, security, microservices, DevOps
- **Data Science/ML**: Model selection, data pipeline, metrics evaluation, MLOps, statistical analysis
- **Frontend Specialization**: UI/UX principles, performance optimization, accessibility, modern frameworks
- **Cybersecurity**: Threat modeling, compliance, incident response, security architecture

### Phase 2: Web Scraping Strategy

**Approach**: Systematically scrape common interview questions from reliable sources, categorize by CS field, and extract expected answer frameworks.

**Target Scraping Sources**:
- **Company Engineering Blogs**: Google, Meta, Amazon, Microsoft engineering interview guides
- **Interview Prep Platforms**: LeetCode discuss, Glassdoor interview experiences, Pramp question banks
- **CS Education Sites**: GeeksforGeeks, HackerRank interview prep, CodePath guides
- **Professional Networks**: LinkedIn interview preparation posts, Reddit CS career threads
- **University Career Centers**: Stanford, MIT, CMU career services interview guides

**Field-Specific Question Examples to Scrape**:

1. **Full-Stack Development**:
   - "Explain the difference between REST and GraphQL APIs"
   - "How would you optimize a React application's performance?"
   - "Design a scalable authentication system for a web application"

2. **IT Management/Leadership**:
   - "How do you handle conflicting priorities in a project?"
   - "Describe your approach to managing a remote development team"
   - "Walk me through how you would migrate a legacy system"

3. **Backend Engineering**:
   - "Design a URL shortening service like bit.ly"
   - "How would you handle database scaling for 1M+ users?"
   - "Explain your approach to microservices communication"

### Phase 3: Web Scraping Implementation

**Approach**: Build scrapers that extract questions, categorize them by CS field, and identify common answer patterns from successful candidates.

**Scraping Strategy**:
1. **Content Extraction**: Use BeautifulSoup/Scrapy to extract question text, context, and answer frameworks
2. **Field Classification**: Apply NLP techniques to automatically categorize questions by CS domain
3. **Answer Pattern Recognition**: Extract common answer structures and expected competencies
4. **Quality Filtering**: Validate questions for clarity, relevance, and professional appropriateness
5. **Expected Points Generation**: Analyze successful answer examples to create scoring rubrics

**Implementation Components**:
- **Web Scraper Service**: Handles HTTP requests, respects robots.txt, implements rate limiting
- **Content Parser**: Extracts structured data from various website formats  
- **Field Classifier**: Uses keyword matching and ML models to categorize questions
- **Quality Validator**: Ensures questions meet professional standards and clarity requirements

### Phase 4: API Endpoints

**File: `routers/questions.py`**
```python
@router.get("/questions/recommended")
async def get_recommended_questions(
    category: Optional[str] = None,
    difficulty: Optional[str] = None,
    limit: int = Query(default=5, le=20)
):
    """Get personalized questions for Keith"""

@router.get("/questions/{question_id}")  
async def get_question_details(question_id: str):
    """Get full question with Keith-enhanced expected points"""

@router.get("/categories")
async def get_categories():
    """List available categories with Keith's strength indicators"""
```

### Phase 5: Frontend Integration Points

**Existing Frontend Files to Connect:**
- `frontend/app/interview-prep/new/page.tsx` - Add question selection UI
- `frontend/components/interview-simulator.tsx` - Use personalized questions
- `frontend/lib/mock-data.ts` - Replace with API calls

**API Integration:**
```typescript
// New service file: frontend/lib/questions-api.ts
export const fetchPersonalizedQuestions = async (filters) => {
  const response = await fetch('/api/v1/interview-prep/questions/recommended')
  return response.json()
}
```

## Implementation Priority

### MVP (Week 1):
1. ✅ Create data models
2. ✅ Seed 10 questions with Keith-specific examples  
3. ✅ Basic API endpoints
4. ✅ Connect to existing frontend

### Enhanced (Week 2):
1. 📊 Add relevance scoring algorithm
2. 🎯 Dynamic difficulty adjustment  
3. 📈 Track question performance
4. 🔄 Question recommendation engine

## Success Metrics

- **Relevance Score**: Average Keith-relevance > 0.8 for recommended questions
- **Usage Pattern**: 80% of selected questions are system design/backend (Keith's strengths)
- **Answer Quality**: Questions with Keith examples show 20% higher STAR completeness

## Technical Notes

**Dependencies to Add:**
```txt
# Add to requirements.txt
sqlalchemy>=2.0.0  # If using database
aiofiles>=22.0.0   # For JSON file operations
```

**Keith Profile Integration:**
- Parse `myProfileinKabel.md` into structured profile data
- Extract: hackathon wins, technical skills, leadership roles, quantifiable results
- Use for question filtering and expected point enhancement

**Web Scraping (Future):**
- Target: company engineering blogs, interview prep sites
- Extract: question patterns, expected answer frameworks
- Moderate: align to Keith's experience level and interests