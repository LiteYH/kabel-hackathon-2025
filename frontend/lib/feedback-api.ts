// Answer Feedback API service

// Types matching backend models
export interface FeedbackPoint {
  category: string;
  score: number;
  score_level: string;
  feedback_text: string;
  suggestions: string[];
}

export interface AIFeedback {
  attempt_id: string;
  overall_score: number;
  overall_level: string;
  technical_accuracy: FeedbackPoint;
  structure_clarity: FeedbackPoint;
  completeness: FeedbackPoint;
  communication: FeedbackPoint;
  strengths: string[];
  missing_key_points: string[];
  improvement_priorities: string[];
  overall_assessment: string;
  recommended_next_steps: string[];
  generated_at: string;
}

export interface AnswerAttempt {
  id: string;
  question_id: string;
  user_id: string;
  user_answer: string;
  submitted_at: string;
  time_taken_seconds: number;
  attempt_number: number;
  session_id?: string;
}

export interface QuestionHint {
  approach_hint: string;
  structure_tip: string;
  key_concepts: string;
  encouragement: string;
}

export interface PracticeSession {
  session_id: string;
  user_id: string;
  question_id: string;
  question_prompt: string;
  started_at: string;
  completed_at?: string;
  total_time_seconds: number;
  attempts: AnswerAttempt[];
  feedback_history: AIFeedback[];
  best_attempt?: AnswerAttempt;
  best_feedback?: AIFeedback;
  improvement_trajectory: number[];
  session_completed: boolean;
}

export interface FeedbackRequest {
  question_id: string;
  user_answer: string;
  time_taken_seconds: number;
  session_id?: string;
  attempt_number?: number;
}

export interface FeedbackResponse {
  success: boolean;
  attempt_id: string;
  feedback: AIFeedback;
  session_updated: boolean;
  message?: string;
}

export interface SessionProgress {
  session_id: string;
  question_prompt: string;
  attempts: number;
  latest_score: number;
  best_score: number;
  improvement?: number;
  total_time_minutes: number;
  score_progression: number[];
  can_retry: boolean;
}

export interface FeedbackSummary {
  user_id: string;
  total_sessions: number;
  total_attempts: number;
  average_score: number;
  score_trend: number[];
  strongest_areas: string[];
  improvement_areas: string[];
  last_session_date?: string;
  sessions_this_week: number;
  current_streak: number;
}

const BASE_URL = 'http://localhost:8000/api/v1/interview-prep/feedback';

export const feedbackAPI = {
  // Session Management
  async createPracticeSession(questionId: string): Promise<{
    success: boolean;
    session_id: string;
    question_id: string;
    question_prompt: string;
    message: string;
  }> {
    const response = await fetch(`${BASE_URL}/sessions?question_id=${questionId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    if (!response.ok) {
      throw new Error('Failed to create practice session');
    }
    return response.json();
  },

  async getPracticeSession(sessionId: string): Promise<PracticeSession> {
    const response = await fetch(`${BASE_URL}/sessions/${sessionId}`);
    if (!response.ok) {
      throw new Error('Failed to fetch practice session');
    }
    return response.json();
  },

  async getSessionProgress(sessionId: string): Promise<SessionProgress> {
    const response = await fetch(`${BASE_URL}/sessions/${sessionId}/progress`);
    if (!response.ok) {
      throw new Error('Failed to fetch session progress');
    }
    return response.json();
  },

  async deletePracticeSession(sessionId: string): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${BASE_URL}/sessions/${sessionId}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to delete session');
    }
    return response.json();
  },

  // Answer Submission
  async submitAnswer(request: FeedbackRequest): Promise<FeedbackResponse> {
    const response = await fetch(`${BASE_URL}/submit-answer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to submit answer');
    }
    return response.json();
  },

  async retryAnswer(request: FeedbackRequest): Promise<FeedbackResponse> {
    const response = await fetch(`${BASE_URL}/retry-answer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to submit retry');
    }
    return response.json();
  },

  async getQuestionHint(questionId: string, previousAnswer: string = ''): Promise<{
    success: boolean;
    hint: QuestionHint;
    question_id: string;
  }> {
    const params = new URLSearchParams({ previous_answer: previousAnswer });
    const response = await fetch(`${BASE_URL}/hint/${questionId}?${params}`);
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to get hint');
    }
    return response.json();
  },

  async completeSession(sessionId: string): Promise<{
    success: boolean;
    session_id: string;
    message: string;
  }> {
    const response = await fetch(`${BASE_URL}/sessions/${sessionId}/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to complete session');
    }
    return response.json();
  },

  // User Analytics
  async getUserSummary(userId: string = 'keith'): Promise<FeedbackSummary> {
    const response = await fetch(`${BASE_URL}/user-summary?user_id=${userId}`);
    if (!response.ok) {
      throw new Error('Failed to fetch user summary');
    }
    return response.json();
  },

  async getQuestionAttempts(questionId: string, userId: string = 'keith'): Promise<{
    question_id: string;
    total_attempts: number;
    attempts: Array<{
      attempt: AnswerAttempt;
      feedback: AIFeedback;
      session_id: string;
    }>;
  }> {
    const response = await fetch(`${BASE_URL}/questions/${questionId}/attempts?user_id=${userId}`);
    if (!response.ok) {
      throw new Error('Failed to fetch question attempts');
    }
    return response.json();
  },

  async getPerformanceAnalytics(userId: string = 'keith'): Promise<{
    user_id: string;
    overall_stats: {
      total_sessions: number;
      total_attempts: number;
      average_score: number;
      current_streak: number;
    };
    score_distribution: {
      excellent: number;
      good: number;
      average: number;
      needs_improvement: number;
      poor: number;
    };
    improvement_areas: string[];
    strongest_areas: string[];
    recent_trend: string;
    recommended_focus: string[];
  }> {
    const response = await fetch(`${BASE_URL}/analytics/performance?user_id=${userId}`);
    if (!response.ok) {
      throw new Error('Failed to fetch performance analytics');
    }
    return response.json();
  },

  async getLeaderboard(limit: number = 10): Promise<{
    leaderboard: Array<{
      rank: number;
      user_id: string;
      display_name: string;
      average_score: number;
      total_sessions: number;
      best_score: number;
      improvement_rate: string;
    }>;
    total_users: number;
  }> {
    const response = await fetch(`${BASE_URL}/leaderboard?limit=${limit}`);
    if (!response.ok) {
      throw new Error('Failed to fetch leaderboard');
    }
    return response.json();
  },

  // Utility functions
  formatTimeSpent(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    if (minutes === 0) {
      return `${remainingSeconds}s`;
    }
    return `${minutes}m ${remainingSeconds}s`;
  },

  getScoreLevelColor(level: string): string {
    switch (level.toLowerCase()) {
      case 'excellent':
        return 'text-green-600';
      case 'good':
        return 'text-blue-600';
      case 'average':
        return 'text-yellow-600';
      case 'needs_improvement':
        return 'text-orange-600';
      case 'poor':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  },

  getScoreLevelBadgeColor(level: string): string {
    switch (level.toLowerCase()) {
      case 'excellent':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'good':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'average':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'needs_improvement':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'poor':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  },
};