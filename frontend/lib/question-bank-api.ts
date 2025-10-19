// Question bank types to match backend models
export interface ExpectedPoint {
  id: string
  bullet_text: string
  explanation?: string
}

export interface InterviewQuestion {
  id: string
  prompt: string
  cs_field: CSField
  subcategory: string
  question_type: QuestionType
  difficulty: DifficultyLevel
  expected_points: ExpectedPoint[]
  time_hint_minutes: number
  tags: string[]
  source_url?: string
  created_at: string
}

export interface QuestionCategory {
  field: CSField
  display_name: string
  description: string
  subcategories: string[]
  question_count: number
}

export enum CSField {
  FULL_STACK = "full_stack",
  BACKEND = "backend", 
  FRONTEND = "frontend",
  DATA_ML = "data_ml",
  IT_MANAGEMENT = "it_management",
  CYBERSECURITY = "cybersecurity",
  SYSTEM_DESIGN = "system_design"
}

export enum DifficultyLevel {
  BEGINNER = "beginner",
  INTERMEDIATE = "intermediate",
  ADVANCED = "advanced"
}

export enum QuestionType {
  BEHAVIORAL = "behavioral",
  TECHNICAL = "technical", 
  SITUATIONAL = "situational",
  SYSTEM_DESIGN = "system_design"
}

export interface QuestionFilter {
  cs_field?: CSField
  difficulty?: DifficultyLevel
  question_type?: QuestionType
  subcategory?: string
  tags?: string[]
}

export interface QuestionResponse {
  questions: InterviewQuestion[]
  total_count: number
  page: number
  per_page: number
}

// Backend API base URL
const API_BASE_URL = 'http://localhost:8000'

// API service functions
export const questionBankAPI = {
  async getCategories(): Promise<QuestionCategory[]> {
    const response = await fetch(`${API_BASE_URL}/api/v1/interview-prep/questions/categories`)
    if (!response.ok) {
      throw new Error(`Failed to fetch categories: ${response.status} ${response.statusText}`)
    }
    const data = await response.json()
    return data.categories
  },

  async getQuestions(params?: {
    cs_field?: CSField
    difficulty?: DifficultyLevel
    question_type?: QuestionType
    subcategory?: string
    page?: number
    per_page?: number
    sort_by?: string
  }): Promise<QuestionResponse> {
    const searchParams = new URLSearchParams()
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString())
        }
      })
    }
    
    const response = await fetch(`${API_BASE_URL}/api/v1/interview-prep/questions/?${searchParams}`)
    if (!response.ok) {
      throw new Error(`Failed to fetch questions: ${response.status} ${response.statusText}`)
    }
    return response.json()
  },

  async getQuestionById(id: string): Promise<{
    question: InterviewQuestion
    related_questions: InterviewQuestion[]
  }> {
    const response = await fetch(`${API_BASE_URL}/api/v1/interview-prep/questions/${id}`)
    if (!response.ok) {
      throw new Error(`Failed to fetch question: ${response.status} ${response.statusText}`)
    }
    return response.json()
  }
}