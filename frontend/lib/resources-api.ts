// Resources API Client
const API_BASE_URL = 'http://localhost:8000/api/v1/interview-prep';

export interface Resource {
  id: string;
  title: string;
  description: string;
  content: string;
  resource_type: 'guide' | 'tip' | 'template' | 'checklist' | 'video' | 'article' | 'exercise';
  category: 'behavioral' | 'technical' | 'communication' | 'preparation' | 'system_design' | 'coding' | 'general';
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'all_levels';
  estimated_time_minutes: number;
  tags: string[];
  external_url?: string;
  video_url?: string;
  views: number;
  likes: number;
  cs_fields: string[];
  prerequisites: string[];
  created_at: string;
  updated_at: string;
}

export interface PersonalizedRecommendation {
  resource_id: string;
  resource: Resource;
  relevance_score: number;
  reason: string;
  priority: number;
}

export interface ResourceCollection {
  id: string;
  title: string;
  description: string;
  resources: Resource[];
  category: string;
  difficulty: string;
  estimated_total_time: number;
}

export interface ResourceResponse {
  resources: Resource[];
  total_count: number;
  personalized_recommendations: PersonalizedRecommendation[];
  featured_collection?: ResourceCollection;
}

export const resourcesAPI = {
  // Get resources with filtering
  async getResources(params?: {
    category?: string;
    resource_type?: string;
    difficulty?: string;
    cs_field?: string;
    limit?: number;
    user_id?: string;
  }): Promise<ResourceResponse> {
    const searchParams = new URLSearchParams();
    
    if (params?.category) searchParams.append('category', params.category);
    if (params?.resource_type) searchParams.append('resource_type', params.resource_type);
    if (params?.difficulty) searchParams.append('difficulty', params.difficulty);
    if (params?.cs_field) searchParams.append('cs_field', params.cs_field);
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.user_id) searchParams.append('user_id', params.user_id);

    const response = await fetch(`${API_BASE_URL}/resources?${searchParams}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch resources: ${response.statusText}`);
    }
    return response.json();
  },

  // Get featured/personalized resources
  async getFeaturedResources(userId: string = 'keith'): Promise<ResourceResponse> {
    const response = await fetch(`${API_BASE_URL}/resources/featured?user_id=${userId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch featured resources: ${response.statusText}`);
    }
    return response.json();
  },

  // Get resource collections
  async getResourceCollections(): Promise<ResourceCollection[]> {
    const response = await fetch(`${API_BASE_URL}/resources/collections`);
    if (!response.ok) {
      throw new Error(`Failed to fetch collections: ${response.statusText}`);
    }
    return response.json();
  },

  // Get specific resource
  async getResource(resourceId: string): Promise<Resource> {
    const response = await fetch(`${API_BASE_URL}/resources/${resourceId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch resource: ${response.statusText}`);
    }
    return response.json();
  },

  // Track resource interaction
  async trackInteraction(
    resourceId: string, 
    action: 'view' | 'complete' | 'bookmark', 
    userId: string = 'keith'
  ): Promise<{ message: string }> {
    const response = await fetch(
      `${API_BASE_URL}/resources/${resourceId}/track?action=${action}&user_id=${userId}`, 
      { method: 'POST' }
    );
    if (!response.ok) {
      throw new Error(`Failed to track interaction: ${response.statusText}`);
    }
    return response.json();
  },

  // Get user progress on resources
  async getUserProgress(userId: string = 'keith'): Promise<Record<string, any>> {
    const response = await fetch(`${API_BASE_URL}/resources/progress/${userId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch user progress: ${response.statusText}`);
    }
    return response.json();
  },

  // Get quick tips (5 minutes or less)
  async getQuickTips(limit: number = 5, userId: string = 'keith'): Promise<Resource[]> {
    const response = await fetch(`${API_BASE_URL}/resources/quick-tips?limit=${limit}&user_id=${userId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch quick tips: ${response.statusText}`);
    }
    return response.json();
  },

  // Search resources
  async searchResources(
    query: string, 
    category?: string, 
    limit: number = 10
  ): Promise<Resource[]> {
    const params = new URLSearchParams({ q: query, limit: limit.toString() });
    if (category) params.append('category', category);

    const response = await fetch(`${API_BASE_URL}/resources/search?${params}`);
    if (!response.ok) {
      throw new Error(`Failed to search resources: ${response.statusText}`);
    }
    return response.json();
  },

  // Get available categories
  async getCategories(): Promise<string[]> {
    const response = await fetch(`${API_BASE_URL}/resources/categories/list`);
    if (!response.ok) {
      throw new Error(`Failed to fetch categories: ${response.statusText}`);
    }
    return response.json();
  },

  // Get available resource types
  async getResourceTypes(): Promise<string[]> {
    const response = await fetch(`${API_BASE_URL}/resources/types/list`);
    if (!response.ok) {
      throw new Error(`Failed to fetch resource types: ${response.statusText}`);
    }
    return response.json();
  }
};

// Utility functions for resource display
export const resourceUtils = {
  // Get icon for resource type
  getResourceTypeIcon(type: string): string {
    const icons: Record<string, string> = {
      guide: '📖',
      tip: '💡',
      template: '📋',
      checklist: '✅',
      video: '🎥',
      article: '📄',
      exercise: '🏋️'
    };
    return icons[type] || '📄';
  },

  // Get color for category
  getCategoryColor(category: string): string {
    const colors: Record<string, string> = {
      behavioral: 'bg-blue-100 text-blue-800',
      technical: 'bg-green-100 text-green-800',
      communication: 'bg-purple-100 text-purple-800',
      preparation: 'bg-orange-100 text-orange-800',
      system_design: 'bg-red-100 text-red-800',
      coding: 'bg-indigo-100 text-indigo-800',
      general: 'bg-gray-100 text-gray-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  },

  // Get color for difficulty
  getDifficultyColor(difficulty: string): string {
    const colors: Record<string, string> = {
      beginner: 'bg-green-100 text-green-700 border-green-200',
      intermediate: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      advanced: 'bg-red-100 text-red-700 border-red-200',
      all_levels: 'bg-blue-100 text-blue-700 border-blue-200'
    };
    return colors[difficulty] || 'bg-gray-100 text-gray-700 border-gray-200';
  },

  // Format estimated time
  formatTime(minutes: number): string {
    if (minutes < 60) {
      return `${minutes} min read`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m read`;
  },

  // Get display name for category
  getCategoryDisplayName(category: string): string {
    const names: Record<string, string> = {
      behavioral: 'Behavioral',
      technical: 'Technical',
      communication: 'Communication',
      preparation: 'Preparation',
      system_design: 'System Design',
      coding: 'Coding',
      general: 'General'
    };
    return names[category] || category;
  },

  // Get display name for resource type
  getResourceTypeDisplayName(type: string): string {
    const names: Record<string, string> = {
      guide: 'Guide',
      tip: 'Tip',
      template: 'Template',
      checklist: 'Checklist',
      video: 'Video',
      article: 'Article',
      exercise: 'Exercise'
    };
    return names[type] || type;
  },

  // Get priority indicator
  getPriorityIndicator(priority: number): { text: string; color: string } {
    if (priority === 1) {
      return { text: 'High Priority', color: 'text-red-600' };
    } else if (priority === 2) {
      return { text: 'Medium Priority', color: 'text-yellow-600' };
    } else {
      return { text: 'Low Priority', color: 'text-green-600' };
    }
  },

  // Format relevance score as percentage
  formatRelevanceScore(score: number): string {
    return `${Math.round(score * 100)}% match`;
  },

  // Truncate content for preview
  truncateContent(content: string, maxLength: number = 200): string {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength).trim() + '...';
  },

  // Extract preview from markdown content
  getContentPreview(content: string): string {
    // Remove markdown formatting for preview
    const cleanContent = content
      .replace(/#{1,6}\s+/g, '') // Remove headers
      .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold
      .replace(/\*(.*?)\*/g, '$1') // Remove italic
      .replace(/`(.*?)`/g, '$1') // Remove code
      .replace(/\[(.*?)\]\(.*?\)/g, '$1') // Remove links
      .replace(/•\s+/g, '') // Remove bullets
      .replace(/\n+/g, ' ') // Replace newlines with spaces
      .trim();

    return this.truncateContent(cleanContent, 150);
  }
};