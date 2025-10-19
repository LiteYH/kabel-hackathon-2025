from enum import Enum
from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class ResourceType(str, Enum):
    """Types of practice resources"""
    GUIDE = "guide"
    TIP = "tip" 
    TEMPLATE = "template"
    CHECKLIST = "checklist"
    VIDEO = "video"
    ARTICLE = "article"
    EXERCISE = "exercise"

class ResourceCategory(str, Enum):
    """Categories for organizing resources"""
    BEHAVIORAL = "behavioral"
    TECHNICAL = "technical"
    COMMUNICATION = "communication"
    PREPARATION = "preparation"
    SYSTEM_DESIGN = "system_design"
    CODING = "coding"
    GENERAL = "general"

class DifficultyLevel(str, Enum):
    """Difficulty levels for resources"""
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"
    ALL_LEVELS = "all_levels"

class Resource(BaseModel):
    """Individual practice resource"""
    id: str
    title: str
    description: str
    content: str = Field(..., description="Main content of the resource")
    resource_type: ResourceType
    category: ResourceCategory
    difficulty: DifficultyLevel
    
    # Metadata
    estimated_time_minutes: int = Field(default=5, description="Time to consume this resource")
    tags: List[str] = Field(default_factory=list)
    
    # External links (optional)
    external_url: Optional[str] = None
    video_url: Optional[str] = None
    
    # Engagement tracking
    views: int = Field(default=0)
    likes: int = Field(default=0)
    
    # Relevance
    cs_fields: List[str] = Field(default_factory=list, description="Relevant CS fields")
    prerequisites: List[str] = Field(default_factory=list)
    
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

class PersonalizedRecommendation(BaseModel):
    """Personalized resource recommendation for user"""
    resource_id: str
    resource: Resource
    relevance_score: float = Field(ge=0, le=1, description="How relevant this is (0-1)")
    reason: str = Field(..., description="Why this resource is recommended")
    priority: int = Field(default=1, description="Priority level (1=high, 3=low)")
    
class ResourceCollection(BaseModel):
    """Collection of related resources"""
    id: str
    title: str
    description: str
    resources: List[Resource]
    category: ResourceCategory
    difficulty: DifficultyLevel
    estimated_total_time: int = Field(description="Total time for all resources in minutes")
    
class UserResourceProgress(BaseModel):
    """Track user's progress through resources"""
    user_id: str = "keith"
    resource_id: str
    viewed: bool = False
    completed: bool = False
    bookmarked: bool = False
    rating: Optional[int] = Field(None, ge=1, le=5, description="User rating 1-5")
    notes: Optional[str] = None
    
    viewed_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    
class ResourceRequest(BaseModel):
    """Request for getting resources"""
    category: Optional[ResourceCategory] = None
    resource_type: Optional[ResourceType] = None
    difficulty: Optional[DifficultyLevel] = None
    cs_field: Optional[str] = None
    limit: int = Field(default=10, ge=1, le=50)
    
class ResourceResponse(BaseModel):
    """Response with resources and metadata"""
    resources: List[Resource]
    total_count: int
    personalized_recommendations: List[PersonalizedRecommendation] = Field(default_factory=list)
    featured_collection: Optional[ResourceCollection] = None