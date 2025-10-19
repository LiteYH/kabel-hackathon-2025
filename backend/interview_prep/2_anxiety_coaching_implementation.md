# 2. Anxiety Coaching Implementation Guide

## Goal: Science-Backed 2-Minute Micro-Exercises for Pre-Interview Calm

Build 4 evidence-based anxiety management techniques with interactive UI and completion tracking.

## Architecture Overview

```
interview_prep/
├── models/
│   └── coaching_models.py      # Exercise, Session, Progress models
├── schemas/  
│   └── coaching_schemas.py     # Request/response models
├── services/
│   └── coaching_service.py     # Exercise logic, progress tracking
└── routers/
    └── coaching.py             # API endpoints
```

## Step-by-Step Implementation

### Phase 1: Data Models

**File: `models/coaching_models.py`**
```python
from enum import Enum
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel

class ExerciseType(str, Enum):
    BREATHING = "breathing"
    VISUALIZATION = "visualization" 
    AFFIRMATIONS = "affirmations"
    QUICK_TIPS = "quick_tips"

class BreathingTechnique(str, Enum):
    CYCLIC_SIGH = "cyclic_sigh"      # Exhale-weighted
    FOUR_SEVEN_EIGHT = "4_7_8"       # 4-7-8 pattern

class Exercise(BaseModel):
    id: str
    type: ExerciseType
    title: str
    description: str
    duration_seconds: int
    scientific_rationale: str
    safety_notes: Optional[str] = None

class ExerciseSession(BaseModel):
    id: str
    user_id: str
    exercise_type: ExerciseType
    technique_used: Optional[str] = None  # For breathing exercises
    duration_completed: int
    completed_at: datetime
    self_reported_anxiety_before: Optional[int] = None  # 1-10 scale
    self_reported_anxiety_after: Optional[int] = None   # 1-10 scale

class DailyProgress(BaseModel):
    date: str  # YYYY-MM-DD
    exercises_completed: List[ExerciseType]
    streak_days: int
    total_time_minutes: int
```

### Phase 2: Exercise Content & Logic

**File: `services/coaching_service.py`**

#### Breathing Exercises
```python
class BreathingService:
    CYCLIC_SIGH_PATTERN = {
        "description": "Exhale-weighted breathing to activate parasympathetic response",
        "steps": [
            {"phase": "inhale", "duration": 4, "instruction": "Breathe in slowly through nose"},
            {"phase": "hold", "duration": 2, "instruction": "Brief pause"},
            {"phase": "exhale", "duration": 8, "instruction": "Long exhale through mouth"},
            {"phase": "rest", "duration": 2, "instruction": "Natural pause"}
        ],
        "cycles": 8,
        "total_duration": 128  # seconds
    }
    
    FOUR_SEVEN_EIGHT_PATTERN = {
        "description": "4-7-8 breathing for anxiety reduction",
        "steps": [
            {"phase": "inhale", "duration": 4, "instruction": "Inhale through nose for 4"},
            {"phase": "hold", "duration": 7, "instruction": "Hold breath for 7"},
            {"phase": "exhale", "duration": 8, "instruction": "Exhale through mouth for 8"}
        ],
        "cycles": 4,
        "total_duration": 76
    }
    
    def get_breathing_pattern(self, technique: BreathingTechnique) -> dict:
        """Return pattern data for frontend animation"""
```

#### Visualization Scripts
```python
class VisualizationService:
    SUCCESS_REHEARSAL_SCRIPT = [
        {
            "step": 1,
            "duration": 10,
            "title": "Enter the Space",
            "script": "Picture yourself walking confidently into the interview room. Notice the welcoming atmosphere, the interviewer's friendly smile..."
        },
        {
            "step": 2, 
            "duration": 15,
            "title": "First Question Success",
            "script": "The interviewer asks the first question. You pause thoughtfully, smile, and begin with a clear structure. Your voice is steady and confident..."
        },
        {
            "step": 3,
            "duration": 15, 
            "title": "Technical Excellence",
            "script": "When discussing your hackathon projects, you effortlessly explain the HMM trading system, the zkLogin architecture. Your expertise shines through..."
        },
        {
            "step": 4,
            "duration": 10,
            "title": "Positive Conclusion", 
            "script": "The interview concludes with mutual enthusiasm. You feel proud of how clearly you communicated your achievements and technical depth..."
        }
    ]
```

#### Personalized Affirmations
```python
class AffirmationService:
    def get_keith_affirmations(self) -> List[str]:
        return [
            "I led 3 hackathon teams to victory through clear technical vision",
            "My HMM trading system and zkLogin innovations demonstrate deep problem-solving ability", 
            "I turn complex constraints into elegant solutions, from blockchain UX to embedded AI",
            "I communicate technical concepts clearly, whether to teammates or judges",
            "My hackathon experience proves I thrive under pressure and tight deadlines",
            "I bring unique expertise in system architecture and team leadership",
            "Every challenge I've faced—from market volatility to resource constraints—made me stronger",
            "I translate cutting-edge research into practical, working solutions"
        ]
```

### Phase 3: API Endpoints

**File: `routers/coaching.py`**
```python
@router.get("/exercises")
async def get_all_exercises():
    """Get list of available anxiety coaching exercises"""

@router.get("/exercises/{exercise_type}")
async def get_exercise_details(exercise_type: ExerciseType):
    """Get specific exercise content and instructions"""

@router.get("/breathing/{technique}")
async def get_breathing_pattern(technique: BreathingTechnique):
    """Get breathing pattern for frontend animation"""

@router.get("/visualization/script")
async def get_visualization_script():
    """Get guided visualization script with Keith-specific success scenarios"""

@router.get("/affirmations/personalized")  
async def get_keith_affirmations():
    """Get Keith's personalized affirmations based on achievements"""

@router.post("/sessions")
async def record_exercise_session(session: ExerciseSession):
    """Track completed exercise session"""

@router.get("/progress/daily")
async def get_daily_progress():
    """Get today's exercise completion status"""

@router.get("/progress/streak")
async def get_streak_info():
    """Get current streak and completion statistics"""
```

### Phase 4: Frontend Integration

**Existing Frontend Files to Enhance:**
- `frontend/app/interview-prep/anxiety-coaching/page.tsx` - Connect to API
- `frontend/components/breathing-exercise.tsx` - Use real breathing patterns

#### Breathing Exercise Enhancement
```typescript
// Update breathing-exercise.tsx to use API data
const fetchBreathingPattern = async (technique: string) => {
  const response = await fetch(`/api/v1/interview-prep/coaching/breathing/${technique}`)
  return response.json()
}

// Add haptic feedback for mobile
const triggerHapticFeedback = (phase: string) => {
  if ('vibrate' in navigator) {
    navigator.vibrate(phase === 'exhale' ? [100] : [50])
  }
}
```

#### Progress Tracking UI
```typescript
// Add to anxiety-coaching page
const ExerciseProgress = () => {
  const [progress, setProgress] = useState(null)
  
  useEffect(() => {
    fetch('/api/v1/interview-prep/coaching/progress/daily')
      .then(res => res.json())
      .then(setProgress)
  }, [])
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Today's Progress</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-2">
          {exercises.map(exercise => (
            <Badge 
              key={exercise.type}
              variant={progress?.exercises_completed?.includes(exercise.type) ? "default" : "outline"}
            >
              {exercise.title}
            </Badge>
          ))}
        </div>
        <p className="text-sm text-muted-foreground mt-2">
          Streak: {progress?.streak_days || 0} days
        </p>
      </CardContent>
    </Card>
  )
}
```

### Phase 5: Scientific Credibility Features

**Evidence Integration:**
```python
class EvidenceService:
    BREATHING_EVIDENCE = {
        "cyclic_sigh": {
            "study": "Cyclic sighing reduces anxiety and improves mood",
            "source": "PMC9364934",
            "effect_size": "Moderate to large anxiety reduction",
            "mechanism": "Activates parasympathetic nervous system"
        },
        "4_7_8": {
            "study": "4-7-8 breathing reduces anxiety and improves HRV", 
            "source": "PubMed 34406156",
            "effect_size": "Small to moderate anxiety reduction",
            "mechanism": "Increases parasympathetic dominance"
        }
    }
```

## Implementation Priority

### MVP (Week 1):
1. ✅ Breathing exercise API with 2 techniques
2. ✅ Keith-personalized affirmations
3. ✅ Basic progress tracking
4. ✅ Frontend integration with existing components

### Enhanced (Week 2):
1. 🧘 Full visualization script implementation
2. 📊 Anxiety rating before/after tracking
3. 📱 Haptic feedback and mobile optimization
4. 📈 Streak gamification and achievement badges

## Success Metrics

- **Completion Rate**: 80% of started exercises completed fully
- **Effectiveness**: 60% report anxiety reduction (self-reported scale)
- **Usage Pattern**: Breathing exercises used most before mock interviews
- **Retention**: 3+ exercise sessions per week indicates engagement

## Technical Notes

**Frontend Animation Libraries:**
```json
// Add to package.json
{
  "framer-motion": "^10.0.0",  // Smooth breathing animations
  "react-spring": "^9.0.0"     // Alternative animation library
}
```

**Safety Implementation:**
- Warning modals for users with respiratory/heart conditions
- Option to skip breathing exercises
- Clear instructions about stopping if dizzy
- Links to professional resources for severe anxiety

**Accessibility:**
- Screen reader compatible instructions
- High contrast mode for visual elements
- Keyboard navigation for all exercises
- Alternative text instructions for animations