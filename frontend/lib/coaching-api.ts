// Coaching API service for anxiety coaching features

// Types matching backend models
export interface BreathingTechnique {
  technique: string;
  name: string;
  duration: number;
  description: string;
  benefit: string;
}

export interface BreathingPattern {
  technique: string;
  description: string;
  steps: Array<{
    phase: string;
    duration: number;
    instruction: string;
  }>;
  cycles: number;
  total_duration: number;
}

export interface Exercise {
  id: string;
  type: string;
  title: string;
  description: string;
  duration_seconds: number;
  scientific_rationale: string;
  safety_notes?: string;
}

export interface VisualizationStep {
  step: number;
  duration: number;
  title: string;
  script: string;
}

export interface VisualizationScript {
  title: string;
  description: string;
  total_duration: number;
  steps: VisualizationStep[];
}

export interface DailyProgress {
  date: string;
  exercises_completed: string[];
  streak_days: number;
  total_time_minutes: number;
}

const BASE_URL = 'http://localhost:8000/api/v1/interview-prep/coaching';

export const coachingAPI = {
  // Get all available exercises
  async getExercises(): Promise<Exercise[]> {
    const response = await fetch(`${BASE_URL}/exercises`);
    if (!response.ok) {
      throw new Error('Failed to fetch exercises');
    }
    return response.json();
  },

  // Get specific exercise details
  async getExerciseDetails(exerciseType: string): Promise<Exercise> {
    const response = await fetch(`${BASE_URL}/exercises/${exerciseType}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch exercise details for ${exerciseType}`);
    }
    return response.json();
  },

  // Get breathing techniques
  async getBreathingTechniques(): Promise<{ techniques: BreathingTechnique[] }> {
    const response = await fetch(`${BASE_URL}/breathing/techniques`);
    if (!response.ok) {
      throw new Error('Failed to fetch breathing techniques');
    }
    return response.json();
  },

  // Get specific breathing pattern
  async getBreathingPattern(technique: string): Promise<BreathingPattern> {
    const response = await fetch(`${BASE_URL}/breathing/${technique}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch breathing pattern for ${technique}`);
    }
    return response.json();
  },

  // Get visualization script
  async getVisualizationScript(): Promise<VisualizationScript> {
    const response = await fetch(`${BASE_URL}/visualization/script`);
    if (!response.ok) {
      throw new Error('Failed to fetch visualization script');
    }
    return response.json();
  },

  // Get Keith's personalized affirmations
  async getPersonalizedAffirmations(): Promise<{ affirmations: string[]; personalized: boolean }> {
    const response = await fetch(`${BASE_URL}/affirmations/personalized`);
    if (!response.ok) {
      throw new Error('Failed to fetch personalized affirmations');
    }
    return response.json();
  },

  // Get general affirmations
  async getGeneralAffirmations(): Promise<{ affirmations: string[]; personalized: boolean }> {
    const response = await fetch(`${BASE_URL}/affirmations/general`);
    if (!response.ok) {
      throw new Error('Failed to fetch general affirmations');
    }
    return response.json();
  },

  // Record exercise session
  async recordExerciseSession(sessionData: {
    exercise_type: string;
    duration_completed: number;
    technique_used?: string;
    anxiety_before?: number;
    anxiety_after?: number;
  }): Promise<{ message: string; session_id: string }> {
    const response = await fetch(`${BASE_URL}/sessions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(sessionData),
    });
    if (!response.ok) {
      throw new Error('Failed to record exercise session');
    }
    return response.json();
  },

  // Get daily progress
  async getDailyProgress(date?: string): Promise<DailyProgress> {
    const url = date ? `${BASE_URL}/progress/daily?date=${date}` : `${BASE_URL}/progress/daily`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Failed to fetch daily progress');
    }
    return response.json();
  },

  // Get streak information
  async getStreakInfo(): Promise<{
    current_streak: number;
    exercises_today: number;
    total_time_today: number;
    date: string;
  }> {
    const response = await fetch(`${BASE_URL}/progress/streak`);
    if (!response.ok) {
      throw new Error('Failed to fetch streak information');
    }
    return response.json();
  },

  // Mark exercise as complete (convenience method)
  async markExerciseComplete(
    exerciseType: string,
    duration: number,
    technique?: string,
    anxietyBefore?: number,
    anxietyAfter?: number
  ): Promise<{ message: string; session_id: string }> {
    const response = await fetch(`${BASE_URL}/exercises/${exerciseType}/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        duration,
        technique,
        anxiety_before: anxietyBefore,
        anxiety_after: anxietyAfter,
      }),
    });
    if (!response.ok) {
      throw new Error('Failed to mark exercise as complete');
    }
    return response.json();
  },
};