# 4. History & Progress Tracking Implementation Guide

## Goal: Local Data Structure for Answer & Feedback Storage

Build a lightweight, local storage system using JSON files and in-memory data structures to track interview practice history, progress metrics, and answer evolution without database complexity.

## Architecture Overview

```
interview_prep/
├── data/                       # Local JSON storage directory
│   ├── attempts.json          # All interview attempts  
│   ├── sessions.json          # Daily session summaries
│   └── user_progress.json     # Calculated progress metrics
├── models/
│   └── history_models.py      # Data structure definitions
├── services/
│   ├── local_storage.py       # JSON file operations
│   ├── progress_calculator.py # In-memory analytics
│   └── data_manager.py        # Orchestrates storage & retrieval
└── routers/
    └── history.py             # API endpoints
```

## Step-by-Step Implementation

### Phase 1: Local Storage Strategy

**Approach**: Use simple JSON files and Python data structures for lightweight, portable storage that doesn't require database setup or management.

**Storage Architecture**:
- **JSON Files**: Human-readable, easily portable, no setup required
- **In-Memory Caching**: Fast access to frequently used data during session
- **File-Based Operations**: Simple read/write operations with atomic updates
- **Auto-Backup**: Automatic backup creation before major data changes
- **Export/Import**: Easy data portability for demo purposes

**Data Organization Strategy**:
```python
from datetime import datetime, date
from typing import List, Optional, Dict, Any
from enum import Enum
from pydantic import BaseModel

class AttemptStatus(str, Enum):
    COMPLETED = "completed"
    IN_PROGRESS = "in_progress"
    ABANDONED = "abandoned"

class WeakDimension(str, Enum):
    RELEVANCE = "relevance"
    STAR_STRUCTURE = "star_structure" 
    SPECIFICITY = "specificity"
    TECHNICAL_ACCURACY = "technical_accuracy"
    CLARITY = "clarity"

class InterviewAttempt(BaseModel):
    id: str
    user_id: str  # "keith-demo"
    question_id: str
    question_text: str
    question_category: str
    version: int  # Auto-increment per question
    answer_text: str
    
    # Scoring results
    total_score: float  # 0-10
    dimension_scores: Dict[str, float]  # Each dimension 0-2
    evidence_count: int
    word_count: int
    duration_seconds: int
    
    # Metadata
    status: AttemptStatus
    created_at: datetime
    completed_at: Optional[datetime] = None
    
    # Keith-specific tracking
    keith_examples_used: List[str]  # Which hackathon projects mentioned
    technical_terms_count: int
    leadership_indicators: int

class DailySession(BaseModel):
    id: str
    user_id: str
    date: date
    attempt_ids: List[str]
    
    # Session metrics
    total_questions: int
    session_average_score: float
    total_practice_time: int  # minutes
    
    # Best performance
    best_attempt_id: str
    best_score: float
    
    # Areas for improvement
    weakest_dimension: WeakDimension
    improvement_suggestions: List[str]
    
    # Keith-specific session data
    hackathon_projects_referenced: List[str]
    new_technical_terms_used: List[str]

class ProgressMetrics(BaseModel):
    user_id: str
    calculation_date: date
    
    # Overall progress
    total_attempts: int
    total_sessions: int
    total_practice_hours: float
    
    # Performance trends (last 30 days)
    average_score_trend: float  # +/- change
    evidence_count_trend: float
    consistency_score: float  # How regular the practice
    
    # Keith's growth areas
    technical_depth_score: float  # Based on technical terms used
    leadership_communication_score: float  # Based on team/leadership mentions
    hackathon_integration_score: float  # How well Keith uses his experiences

class EvidenceHeatmap(BaseModel):
    """Unique feature: visualize quantifiable evidence over time"""
    attempt_id: str
    evidence_tokens: List[Dict[str, Any]]  # [{type, value, position, keith_relevance}]
    heatmap_data: Dict[str, int]  # evidence_type -> count
    keith_authenticity_score: float  # How well evidence relates to Keith's actual experience
```

### Phase 2: Local Storage Implementation

**Approach**: Implement lightweight JSON-based storage with in-memory caching for fast access and simple file operations for persistence.

**Core Storage Operations**:
1. **File Management**: Create/read/update JSON files with proper error handling
2. **Data Validation**: Ensure data integrity before writing to files
3. **Atomic Updates**: Prevent data corruption during concurrent operations
4. **Backup Creation**: Automatic backups before significant changes
5. **Memory Caching**: Load frequently accessed data into memory for performance

**JSON File Structure Design**:
- **attempts.json**: Array of all interview attempts with full details
- **sessions.json**: Daily session summaries and aggregate metrics
- **user_progress.json**: Calculated progress metrics and trends
- **backup/**: Timestamped backup copies for data safety

**Local Storage Benefits**:
- No database setup or configuration required
- Easy to inspect and debug data directly
- Simple backup and restore procedures
- Portable across different environments
- No external dependencies or services needed
    
    def _extract_keith_examples(self, answer: str) -> List[str]:
        """Identify which of Keith's projects are mentioned"""
        keith_projects = {
            "hmm_trading": ["hmm", "trading", "quant", "bitcoin", "backtesting"],
            "zklogin": ["zklogin", "blockchain", "authentication", "slush wallet"],
            "healthcare_ai": ["n8n", "rag", "llm", "healthcare", "automation"],
            "hackathon_leadership": ["team lead", "coordinator", "architect", "hackathon"]
        }
        
        mentioned_projects = []
        answer_lower = answer.lower()
        
        for project, keywords in keith_projects.items():
            if any(keyword in answer_lower for keyword in keywords):
                mentioned_projects.append(project)
                
        return mentioned_projects
    
    async def create_session_summary(self, user_id: str, session_date: date) -> DailySession:
        """Create end-of-session analytics"""
        
        attempts = await self.get_attempts_by_date(user_id, session_date)
        
        if not attempts:
            return None
            
        # Calculate session metrics
        session_avg = sum(a.total_score for a in attempts) / len(attempts)
        best_attempt = max(attempts, key=lambda a: a.total_score)
        total_time = sum(a.duration_seconds for a in attempts) // 60
        
        # Find weakest dimension across session
        dimension_totals = {}
        for attempt in attempts:
            for dim, score in attempt.dimension_scores.items():
                dimension_totals[dim] = dimension_totals.get(dim, 0) + score
                
        weakest_dim = min(dimension_totals.keys(), key=lambda d: dimension_totals[d])
        
        # Keith-specific analytics
        all_projects = []
        all_terms = []
        for attempt in attempts:
            all_projects.extend(attempt.keith_examples_used)
            # Extract new technical terms logic here
            
        return DailySession(
            id=f"session_{user_id}_{session_date}",
            user_id=user_id,
            date=session_date,
            attempt_ids=[a.id for a in attempts],
            total_questions=len(attempts),
            session_average_score=session_avg,
            total_practice_time=total_time,
            best_attempt_id=best_attempt.id,
            best_score=best_attempt.total_score,
            weakest_dimension=WeakDimension(weakest_dim),
            hackathon_projects_referenced=list(set(all_projects)),
            new_technical_terms_used=list(set(all_terms))
        )
```

### Phase 3: Analytics & Insights Service

**File: `services/analytics_service.py`**
```python
class AnalyticsService:
    def __init__(self, history_service: HistoryService):
        self.history = history_service
    
    async def generate_progress_metrics(self, user_id: str) -> ProgressMetrics:
        """Calculate comprehensive progress over time"""
        
        attempts = await self.history.get_recent_attempts(user_id, days=30)
        sessions = await self.history.get_recent_sessions(user_id, days=30)
        
        # Calculate trends
        score_trend = self._calculate_score_trend(attempts)
        evidence_trend = self._calculate_evidence_trend(attempts)
        consistency = self._calculate_consistency_score(sessions)
        
        # Keith-specific metrics
        technical_depth = self._calculate_technical_depth_score(attempts)
        leadership_score = self._calculate_leadership_communication_score(attempts)
        hackathon_integration = self._calculate_hackathon_integration_score(attempts)
        
        return ProgressMetrics(
            user_id=user_id,
            calculation_date=date.today(),
            total_attempts=len(attempts),
            total_sessions=len(sessions),
            total_practice_hours=sum(s.total_practice_time for s in sessions) / 60,
            average_score_trend=score_trend,
            evidence_count_trend=evidence_trend,
            consistency_score=consistency,
            technical_depth_score=technical_depth,
            leadership_communication_score=leadership_score,
            hackathon_integration_score=hackathon_integration
        )
    
    def generate_evidence_heatmap(self, attempt: InterviewAttempt) -> EvidenceHeatmap:
        """Create Keith's unique Evidence Heatmap feature"""
        
        evidence_tokens = self._extract_evidence_tokens(attempt.answer_text)
        
        # Categorize evidence by type
        heatmap_data = {
            "metrics": 0,        # Numbers, percentages, scale
            "timeframes": 0,     # Duration, deadlines
            "technical": 0,      # APIs, frameworks, methodologies  
            "impact": 0,         # Results, outcomes, improvements
            "keith_authentic": 0 # Evidence that relates to Keith's actual projects
        }
        
        keith_authenticity_score = 0
        
        for token in evidence_tokens:
            # Classify token type
            token_type = self._classify_evidence_token(token)
            heatmap_data[token_type] += 1
            
            # Check if evidence relates to Keith's real experience
            if self._is_keith_authentic_evidence(token, attempt.keith_examples_used):
                keith_authenticity_score += 1
                heatmap_data["keith_authentic"] += 1
        
        # Normalize authenticity score
        keith_authenticity_score = keith_authenticity_score / max(len(evidence_tokens), 1)
        
        return EvidenceHeatmap(
            attempt_id=attempt.id,
            evidence_tokens=evidence_tokens,
            heatmap_data=heatmap_data,
            keith_authenticity_score=keith_authenticity_score
        )
    
    async def compare_attempts(self, attempt_id_1: str, attempt_id_2: str) -> Dict[str, Any]:
        """Generate diff view between two attempts"""
        
        attempt1 = await self.history.get_attempt(attempt_id_1)
        attempt2 = await self.history.get_attempt(attempt_id_2)
        
        return {
            "score_delta": attempt2.total_score - attempt1.total_score,
            "evidence_delta": attempt2.evidence_count - attempt1.evidence_count,
            "word_count_delta": attempt2.word_count - attempt1.word_count,
            "new_keith_examples": list(set(attempt2.keith_examples_used) - set(attempt1.keith_examples_used)),
            "dimension_improvements": {
                dim: attempt2.dimension_scores.get(dim, 0) - attempt1.dimension_scores.get(dim, 0)
                for dim in attempt1.dimension_scores.keys()
            },
            "heatmap_evolution": self._compare_evidence_heatmaps(attempt1, attempt2)
        }
```

### Phase 4: Export/Import Service

**File: `services/export_service.py`**
```python
class ExportService:
    """Enable cross-device demo and data portability"""
    
    async def export_user_data(self, user_id: str) -> Dict[str, Any]:
        """Export all Keith's interview prep data"""
        
        attempts = await history_service.get_all_attempts(user_id)
        sessions = await history_service.get_all_sessions(user_id) 
        progress = await analytics_service.generate_progress_metrics(user_id)
        
        return {
            "export_date": datetime.now().isoformat(),
            "user_id": user_id,
            "attempts": [a.dict() for a in attempts],
            "sessions": [s.dict() for s in sessions],
            "progress_metrics": progress.dict(),
            "metadata": {
                "total_attempts": len(attempts),
                "date_range": {
                    "first": min(a.created_at for a in attempts) if attempts else None,
                    "last": max(a.created_at for a in attempts) if attempts else None
                }
            }
        }
    
    async def import_user_data(self, data: Dict[str, Any]) -> bool:
        """Import previously exported data"""
        # Validation and import logic
        pass
```

### Phase 5: API Endpoints

**File: `routers/history.py`**
```python
@router.get("/history/attempts")
async def get_attempt_history(
    question_id: Optional[str] = None,
    limit: int = Query(default=20, le=100)
) -> List[InterviewAttempt]:
    """Get Keith's attempt history, optionally filtered by question"""

@router.get("/history/attempts/{attempt_id}")
async def get_attempt_details(attempt_id: str) -> InterviewAttempt:
    """Get specific attempt with full details"""

@router.get("/history/sessions") 
async def get_session_history(days: int = 30) -> List[DailySession]:
    """Get session summaries for the last N days"""

@router.get("/history/progress")
async def get_progress_metrics() -> ProgressMetrics:
    """Get comprehensive progress analytics"""

@router.get("/history/evidence-heatmap/{attempt_id}")
async def get_evidence_heatmap(attempt_id: str) -> EvidenceHeatmap:
    """Get Keith's unique Evidence Heatmap for an attempt"""

@router.post("/history/compare")
async def compare_attempts(attempt1_id: str, attempt2_id: str) -> Dict[str, Any]:
    """Compare two attempts to show growth"""

@router.get("/history/trends")
async def get_performance_trends(days: int = 30) -> Dict[str, List[float]]:
    """Get score trends over time for visualization"""

@router.post("/export")
async def export_data() -> Dict[str, Any]:
    """Export all Keith's data for backup/demo"""

@router.post("/import")
async def import_data(data: Dict[str, Any]) -> Dict[str, str]:
    """Import previously exported data"""
```

### Phase 6: Frontend Visualization

**New Components to Create:**

#### Evidence Heatmap Component
```typescript
// frontend/components/evidence-heatmap.tsx
const EvidenceHeatmap = ({ attemptId }: { attemptId: string }) => {
  const [heatmapData, setHeatmapData] = useState(null)
  
  useEffect(() => {
    fetch(`/api/v1/interview-prep/history/evidence-heatmap/${attemptId}`)
      .then(res => res.json())
      .then(setHeatmapData)
  }, [attemptId])
  
  if (!heatmapData) return <div>Loading heatmap...</div>
  
  return (
    <div className="grid grid-cols-5 gap-2">
      {Object.entries(heatmapData.heatmap_data).map(([type, count]) => (
        <div key={type} className="text-center">
          <div 
            className={`h-8 w-8 rounded mx-auto ${getHeatColor(count)}`}
            title={`${type}: ${count} evidence tokens`}
          />
          <p className="text-xs mt-1">{type}</p>
        </div>
      ))}
    </div>
  )
}
```

#### Progress Dashboard
```typescript
// Add to existing interview-prep/page.tsx
const ProgressDashboard = () => {
  const [metrics, setMetrics] = useState(null)
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Keith's Growth Analytics</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Technical Depth</p>
            <div className="text-2xl font-bold">{metrics?.technical_depth_score.toFixed(1)}/5</div>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Hackathon Integration</p>
            <div className="text-2xl font-bold">{metrics?.hackathon_integration_score.toFixed(1)}/5</div>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Leadership Communication</p>
            <div className="text-2xl font-bold">{metrics?.leadership_communication_score.toFixed(1)}/5</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
```

## Implementation Priority

### MVP (Week 1):
1. ✅ Basic attempt storage and retrieval
2. ✅ Session summary generation
3. ✅ Evidence heatmap calculation  
4. ✅ Progress metrics API
5. ✅ Simple history view in frontend

### Enhanced (Week 2):
1. 📊 Advanced trend analysis and forecasting
2. 🔍 Attempt comparison and diff visualization
3. 📱 Export/import functionality
4. 📈 Interactive charts and progress visualization

## Success Metrics

- **Data Completeness**: 95% of attempts have complete metadata 
- **Insight Quality**: Users find progress metrics actionable and motivating
- **Keith Authenticity**: 80%+ of evidence tokens relate to real projects
- **Usage Engagement**: Users check progress dashboard 3+ times per week

## Technical Notes

**Storage Strategy:**
```python
# For MVP: JSON file storage
# For Production: SQLite or PostgreSQL with proper indexing
# Consider: Time-series database for metrics (InfluxDB)
```

**Performance Optimization:**
- Cache progress metrics (recalculate daily)
- Paginate attempt history for large datasets  
- Pre-compute evidence heatmaps
- Index by user_id, question_id, date for fast queries

**Privacy & Retention:**
- Configurable data retention (default 1 year)
- Option to delete specific attempts
- Anonymized export for demo purposes
- Clear data ownership and portability