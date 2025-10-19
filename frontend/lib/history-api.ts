// Session History API Client
const API_BASE_URL = 'http://localhost:8000/api/v1/interview-prep';

export interface SessionHistory {
  session_id: string;
  user_id: string;
  question_id: string;
  question_prompt: string;
  question_category: string;
  difficulty: string;
  started_at: string;
  completed_at?: string;
  duration_minutes: number;
  attempts_count: number;
  best_score: number;
  final_score: number;
  improvement: number;
  status: string;
  user_answer: string;
  ai_feedback_summary: string;
  time_per_attempt_avg: number;
  retry_count: number;
  key_improvements: string[];
}

export interface UserProgress {
  user_id: string;
  total_sessions: number;
  total_practice_time_hours: number;
  total_attempts: number;
  average_score: number;
  sessions_this_week: number;
  sessions_this_month: number;
  last_session_date?: string;
  current_streak_days: number;
  longest_streak_days: number;
  score_progression: number[];
  weekly_session_count: number[];
  field_stats: Record<string, {
    sessions: number;
    total_score: number;
    average: number;
    last_session?: string;
  }>;
  favorite_categories: string[];
  strongest_skills: string[];
  improvement_focus: string[];
  weekly_goal: number;
  achievements: string[];
  updated_at: string;
}

export interface SessionTimeline {
  timestamp: string;
  attempt_number: number;
  time_taken: number;
  score: number;
}

export interface SessionDetails {
  session: any; // Full session object
  timeline: SessionTimeline[];
}

export interface PerformanceAnalytics {
  overall_progress: UserProgress;
  score_trend: 'improving' | 'declining' | 'stable';
  category_performance: Record<string, {
    sessions: number;
    average: number;
  }>;
  recent_activity: {
    sessions_last_7_days: number;
    sessions_last_30_days: number;
    avg_score_last_10: number;
  };
}

export interface WeeklyStats {
  weekly_breakdown: Record<string, {
    sessions: number;
    total_time: number;
    avg_score: number;
  }>;
  total_sessions: number;
  total_time_hours: number;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  question_prompt: string;
  category: string;
  score: number;
  date: string;
  attempts: number;
}

export const historyAPI = {
  // Get recent practice sessions
  async getRecentSessions(limit: number = 10): Promise<SessionHistory[]> {
    const response = await fetch(`${API_BASE_URL}/history/sessions?limit=${limit}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch sessions: ${response.statusText}`);
    }
    return response.json();
  },

  // Get detailed session information
  async getSessionDetails(sessionId: string): Promise<SessionDetails> {
    const response = await fetch(`${API_BASE_URL}/history/sessions/${sessionId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch session details: ${response.statusText}`);
    }
    return response.json();
  },

  // Get user progress and statistics
  async getUserProgress(userId: string = 'keith'): Promise<UserProgress> {
    const response = await fetch(`${API_BASE_URL}/history/progress?user_id=${userId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch user progress: ${response.statusText}`);
    }
    return response.json();
  },

  // Get performance analytics
  async getPerformanceAnalytics(userId: string = 'keith'): Promise<PerformanceAnalytics> {
    const response = await fetch(`${API_BASE_URL}/history/analytics?user_id=${userId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch analytics: ${response.statusText}`);
    }
    return response.json();
  },

  // Search sessions
  async searchSessions(
    query: string, 
    category?: string, 
    limit: number = 20
  ): Promise<SessionHistory[]> {
    const params = new URLSearchParams({ q: query, limit: limit.toString() });
    if (category) params.append('category', category);
    
    const response = await fetch(`${API_BASE_URL}/history/sessions/search?${params}`);
    if (!response.ok) {
      throw new Error(`Failed to search sessions: ${response.statusText}`);
    }
    return response.json();
  },

  // Get sessions by date range
  async getSessionsByDateRange(
    startDate: string, 
    endDate: string, 
    userId: string = 'keith'
  ): Promise<SessionHistory[]> {
    const params = new URLSearchParams({
      start_date: startDate,
      end_date: endDate,
      user_id: userId
    });
    
    const response = await fetch(`${API_BASE_URL}/history/sessions/date-range?${params}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch sessions by date: ${response.statusText}`);
    }
    return response.json();
  },

  // Delete session
  async deleteSession(sessionId: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/history/sessions/${sessionId}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error(`Failed to delete session: ${response.statusText}`);
    }
    return response.json();
  },

  // Get weekly statistics
  async getWeeklyStats(userId: string = 'keith'): Promise<WeeklyStats> {
    const response = await fetch(`${API_BASE_URL}/history/stats/weekly?user_id=${userId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch weekly stats: ${response.statusText}`);
    }
    return response.json();
  },

  // Get leaderboard
  async getLeaderboard(
    category?: string, 
    timePeriod: 'week' | 'month' | 'all_time' = 'all_time'
  ): Promise<LeaderboardEntry[]> {
    const params = new URLSearchParams({ time_period: timePeriod });
    if (category) params.append('category', category);
    
    const response = await fetch(`${API_BASE_URL}/history/leaderboard?${params}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch leaderboard: ${response.statusText}`);
    }
    return response.json();
  }
};

// Utility functions for formatting and display
export const historyUtils = {
  // Format duration from minutes to readable string
  formatDuration(minutes: number): string {
    if (minutes < 60) {
      return `${minutes}m`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  },

  // Get score color class (0-5 scale)
  getScoreColor(score: number): string {
    if (score >= 4.5) return 'text-green-600';
    if (score >= 3.5) return 'text-blue-600';
    if (score >= 2.5) return 'text-yellow-600';
    if (score >= 1.5) return 'text-orange-600';
    return 'text-red-600';
  },

  // Get improvement indicator
  getImprovementIndicator(improvement: number): { text: string; color: string; icon: string } {
    if (improvement > 0) {
      return {
        text: `+${improvement}`,
        color: 'text-green-600',
        icon: '↗'
      };
    } else if (improvement < 0) {
      return {
        text: improvement.toString(),
        color: 'text-red-600',
        icon: '↘'
      };
    } else {
      return {
        text: '0',
        color: 'text-gray-600',
        icon: '→'
      };
    }
  },

  // Format relative time
  formatRelativeTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    const diffInWeeks = Math.floor(diffInDays / 7);
    if (diffInWeeks < 4) return `${diffInWeeks}w ago`;
    
    return date.toLocaleDateString();
  },

  // Calculate streak from sessions
  calculateStreak(sessions: SessionHistory[]): number {
    if (sessions.length === 0) return 0;

    // Sort sessions by date (most recent first)
    const sortedSessions = [...sessions].sort((a, b) => 
      new Date(b.started_at).getTime() - new Date(a.started_at).getTime()
    );

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (const session of sortedSessions) {
      const sessionDate = new Date(session.started_at);
      sessionDate.setHours(0, 0, 0, 0);

      const dayDiff = Math.floor(
        (currentDate.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (dayDiff === streak) {
        streak++;
      } else if (dayDiff > streak) {
        break;
      }
    }

    return streak;
  },

  // Get category display name
  getCategoryDisplayName(category: string): string {
    const categoryMap: Record<string, string> = {
      'frontend': 'Frontend',
      'backend': 'Backend', 
      'full_stack': 'Full Stack',
      'mobile_development': 'Mobile',
      'devops': 'DevOps',
      'security': 'Security',
      'qa_testing': 'QA/Testing',
      'data_structures_algorithms': 'DSA',
      'system_design': 'System Design',
      'databases': 'Databases'
    };
    return categoryMap[category] || category;
  }
};