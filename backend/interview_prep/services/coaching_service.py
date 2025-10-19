import json
import os
from datetime import datetime, date
from typing import List, Dict, Optional
from uuid import uuid4

from ..models.coaching_models import (
    Exercise, ExerciseSession, DailyProgress, 
    ExerciseType, BreathingTechnique, BreathingPattern,
    VisualizationScript, VisualizationStep
)

class BreathingService:
    """Service for managing breathing exercise patterns and techniques"""
    
    CYCLIC_SIGH_PATTERN = {
        "technique": "cyclic_sigh",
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
        "technique": "4_7_8",
        "description": "4-7-8 breathing for anxiety reduction",
        "steps": [
            {"phase": "inhale", "duration": 4, "instruction": "Inhale through nose for 4"},
            {"phase": "hold", "duration": 7, "instruction": "Hold breath for 7"},
            {"phase": "exhale", "duration": 8, "instruction": "Exhale through mouth for 8"}
        ],
        "cycles": 4,
        "total_duration": 76
    }
    
    def get_breathing_pattern(self, technique: BreathingTechnique) -> BreathingPattern:
        """Return pattern data for frontend animation"""
        if technique == BreathingTechnique.CYCLIC_SIGH:
            return BreathingPattern(**self.CYCLIC_SIGH_PATTERN)
        elif technique == BreathingTechnique.FOUR_SEVEN_EIGHT:
            return BreathingPattern(**self.FOUR_SEVEN_EIGHT_PATTERN)
        else:
            raise ValueError(f"Unknown breathing technique: {technique}")
    
    def get_all_breathing_techniques(self) -> List[Dict]:
        """Get list of all available breathing techniques"""
        return [
            {
                "technique": "cyclic_sigh",
                "name": "Cyclic Sighing",
                "duration": 128,
                "description": "Exhale-weighted breathing for quick anxiety relief",
                "benefit": "Activates parasympathetic nervous system"
            },
            {
                "technique": "4_7_8",
                "name": "4-7-8 Breathing",
                "duration": 76,
                "description": "Classic anxiety reduction technique",
                "benefit": "Improves heart rate variability"
            }
        ]

class VisualizationService:
    """Service for guided visualization scripts with Keith-specific content"""
    
    SUCCESS_REHEARSAL_SCRIPT = VisualizationScript(
        title="Interview Success Rehearsal",
        description="Visualize yourself confidently succeeding in your interview",
        total_duration=50,  # 50 seconds total
        steps=[
            VisualizationStep(
                step=1,
                duration=10,
                title="Enter the Space",
                script="Picture yourself walking confidently into the interview room. Notice the welcoming atmosphere, the interviewer's friendly smile. You feel prepared and excited to share your expertise."
            ),
            VisualizationStep(
                step=2,
                duration=15,
                title="First Question Success",
                script="The interviewer asks the first question. You pause thoughtfully, smile, and begin with a clear structure. Your voice is steady and confident as you draw from your rich hackathon experience."
            ),
            VisualizationStep(
                step=3,
                duration=15,
                title="Technical Excellence",
                script="When discussing your projects, you effortlessly explain the HMM trading system, the zkLogin architecture. Your expertise in blockchain UX and embedded AI shines through. The interviewer is impressed by your depth."
            ),
            VisualizationStep(
                step=4,
                duration=10,
                title="Positive Conclusion",
                script="The interview concludes with mutual enthusiasm. You feel proud of how clearly you communicated your achievements and technical depth. You leave knowing you've shown your best self."
            )
        ]
    )
    
    def get_visualization_script(self) -> VisualizationScript:
        """Get the Keith-personalized visualization script"""
        return self.SUCCESS_REHEARSAL_SCRIPT

class AffirmationService:
    """Service for personalized affirmations based on Keith's achievements"""
    
    def get_keith_affirmations(self) -> List[str]:
        """Get Keith's personalized affirmations based on hackathon victories"""
        return [
            "I led 3 hackathon teams to victory through clear technical vision",
            "My HMM trading system and zkLogin innovations demonstrate deep problem-solving ability", 
            "I turn complex constraints into elegant solutions, from blockchain UX to embedded AI",
            "I communicate technical concepts clearly, whether to teammates or judges",
            "My hackathon experience proves I thrive under pressure and tight deadlines",
            "I bring unique expertise in system architecture and team leadership",
            "Every challenge I've faced—from market volatility to resource constraints—made me stronger",
            "I translate cutting-edge research into practical, working solutions",
            "I am confident in my ability to explain complex systems in simple terms",
            "My track record of hackathon wins shows I deliver results under any circumstances"
        ]
    
    def get_general_affirmations(self) -> List[str]:
        """Get general confidence-building affirmations"""
        return [
            "I am well-prepared and capable of handling any question",
            "My skills and experience make me a valuable candidate",
            "I communicate clearly and confidently",
            "I am calm, focused, and ready to showcase my abilities",
            "Every interview is an opportunity to learn and grow",
            "I trust in my preparation and my abilities",
            "I bring unique value to any team I join",
            "I am confident in my technical skills and problem-solving abilities"
        ]

class CoachingService:
    """Main service for anxiety coaching functionality"""
    
    def __init__(self):
        self.breathing_service = BreathingService()
        self.visualization_service = VisualizationService()
        self.affirmation_service = AffirmationService()
        
        # File paths for data storage
        self.data_dir = os.path.join(os.path.dirname(__file__), "../data")
        self.sessions_file = os.path.join(self.data_dir, "exercise_sessions.json")
        self.progress_file = os.path.join(self.data_dir, "daily_progress.json")
        
        # Ensure data directory exists
        os.makedirs(self.data_dir, exist_ok=True)
    
    def get_all_exercises(self) -> List[Exercise]:
        """Get list of all available anxiety coaching exercises"""
        return [
            Exercise(
                id="breathing",
                type=ExerciseType.BREATHING,
                title="Breathing Exercises",
                description="Calm your nerves with guided breathing techniques",
                duration_seconds=120,
                scientific_rationale="Activates parasympathetic nervous system to reduce anxiety",
                safety_notes="Stop if you feel dizzy. Skip if you have respiratory conditions."
            ),
            Exercise(
                id="visualization",
                type=ExerciseType.VISUALIZATION,
                title="Success Visualization",
                description="Picture yourself succeeding in the interview",
                duration_seconds=50,
                scientific_rationale="Mental rehearsal improves confidence and reduces anxiety",
                safety_notes="Find a quiet space where you can close your eyes safely"
            ),
            Exercise(
                id="affirmations",
                type=ExerciseType.AFFIRMATIONS,
                title="Personalized Affirmations",
                description="Build confidence with empowering statements",
                duration_seconds=90,
                scientific_rationale="Positive self-talk reduces negative thought patterns",
                safety_notes="Read slowly and with intention for maximum impact"
            ),
            Exercise(
                id="quick_tips",
                type=ExerciseType.QUICK_TIPS,
                title="Quick Anxiety Tips",
                description="Practical strategies for managing interview anxiety",
                duration_seconds=60,
                scientific_rationale="Cognitive behavioral techniques for anxiety management",
                safety_notes="Use these techniques as needed throughout your day"
            )
        ]
    
    def record_exercise_session(self, session: ExerciseSession) -> bool:
        """Record a completed exercise session"""
        try:
            # Load existing sessions
            sessions = []
            if os.path.exists(self.sessions_file):
                with open(self.sessions_file, 'r') as f:
                    sessions_data = json.load(f)
                    sessions = sessions_data.get('sessions', [])
            
            # Add new session
            session_dict = session.dict()
            session_dict['completed_at'] = session.completed_at.isoformat()
            sessions.append(session_dict)
            
            # Save back to file
            with open(self.sessions_file, 'w') as f:
                json.dump({'sessions': sessions}, f, indent=2)
            
            # Update daily progress
            self._update_daily_progress(session.exercise_type, session.duration_completed)
            
            return True
        except Exception as e:
            print(f"Error recording session: {e}")
            return False
    
    def get_daily_progress(self, target_date: Optional[str] = None) -> DailyProgress:
        """Get daily progress for specified date (default: today)"""
        if target_date is None:
            target_date = date.today().strftime("%Y-%m-%d")
        
        # Load progress data
        progress_data = {}
        if os.path.exists(self.progress_file):
            with open(self.progress_file, 'r') as f:
                progress_data = json.load(f)
        
        day_data = progress_data.get(target_date, {
            "exercises_completed": [],
            "streak_days": 0,
            "total_time_minutes": 0
        })
        
        return DailyProgress(
            date=target_date,
            exercises_completed=[ExerciseType(ex) for ex in day_data["exercises_completed"]],
            streak_days=day_data["streak_days"],
            total_time_minutes=day_data["total_time_minutes"]
        )
    
    def _update_daily_progress(self, exercise_type: ExerciseType, duration_seconds: int):
        """Internal method to update daily progress"""
        today = date.today().strftime("%Y-%m-%d")
        
        # Load existing progress
        progress_data = {}
        if os.path.exists(self.progress_file):
            with open(self.progress_file, 'r') as f:
                progress_data = json.load(f)
        
        # Get or create today's data
        if today not in progress_data:
            progress_data[today] = {
                "exercises_completed": [],
                "streak_days": 1,  # Will be calculated properly
                "total_time_minutes": 0
            }
        
        day_data = progress_data[today]
        
        # Add exercise if not already completed today
        if exercise_type.value not in day_data["exercises_completed"]:
            day_data["exercises_completed"].append(exercise_type.value)
        
        # Add time
        day_data["total_time_minutes"] += duration_seconds // 60
        
        # Calculate streak (simplified - just increment if exercises done today)
        if len(day_data["exercises_completed"]) > 0:
            day_data["streak_days"] = self._calculate_streak(progress_data, today)
        
        # Save back
        with open(self.progress_file, 'w') as f:
            json.dump(progress_data, f, indent=2)
    
    def _calculate_streak(self, progress_data: dict, current_date: str) -> int:
        """Calculate current streak of days with completed exercises"""
        # Simplified streak calculation - just return number of days with any exercises
        streak = 0
        dates = sorted(progress_data.keys(), reverse=True)
        
        for date_str in dates:
            if progress_data[date_str]["exercises_completed"]:
                streak += 1
            else:
                break
        
        return streak