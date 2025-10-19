from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional

from ..models.resource_models import (
    Resource, ResourceRequest, ResourceResponse, ResourceCollection,
    ResourceType, ResourceCategory, DifficultyLevel, UserResourceProgress
)
from ..services.resource_service import ResourceService

router = APIRouter(
    prefix="/resources",
    tags=["Practice Resources"]
)

resource_service = ResourceService()

@router.get("/", response_model=ResourceResponse)
async def get_resources(
    category: Optional[ResourceCategory] = Query(None, description="Filter by category"),
    resource_type: Optional[ResourceType] = Query(None, description="Filter by resource type"),
    difficulty: Optional[DifficultyLevel] = Query(None, description="Filter by difficulty"),
    cs_field: Optional[str] = Query(None, description="Filter by CS field"),
    limit: int = Query(default=10, ge=1, le=50, description="Number of resources to return"),
    user_id: str = Query(default="keith", description="User ID for personalization")
):
    """Get practice resources with optional filtering and personalization"""
    try:
        request = ResourceRequest(
            category=category,
            resource_type=resource_type,
            difficulty=difficulty,
            cs_field=cs_field,
            limit=limit
        )
        
        response = resource_service.get_resources(request, user_id)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching resources: {str(e)}")

@router.get("/featured", response_model=ResourceResponse)
async def get_featured_resources(
    user_id: str = Query(default="keith", description="User ID for personalization")
):
    """Get personalized featured resources based on user progress"""
    try:
        # Get highly relevant resources with personalization
        request = ResourceRequest(limit=8)
        response = resource_service.get_resources(request, user_id)
        
        # Return only top personalized recommendations
        featured_resources = []
        if response.personalized_recommendations:
            rec_ids = {rec.resource_id for rec in response.personalized_recommendations[:6]}
            featured_resources = [r for r in response.resources if r.id in rec_ids]
        
        if not featured_resources:
            # Fallback to top resources by type
            request = ResourceRequest(resource_type=ResourceType.GUIDE, limit=6)
            fallback_response = resource_service.get_resources(request, user_id)
            featured_resources = fallback_response.resources
        
        return ResourceResponse(
            resources=featured_resources,
            total_count=len(featured_resources),
            personalized_recommendations=response.personalized_recommendations[:3],
            featured_collection=response.featured_collection
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching featured resources: {str(e)}")

@router.get("/collections", response_model=List[ResourceCollection])
async def get_resource_collections():
    """Get all resource collections"""
    try:
        collections = resource_service.get_collections()
        return collections
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching collections: {str(e)}")

@router.get("/{resource_id}", response_model=Resource)
async def get_resource(resource_id: str):
    """Get a specific resource by ID"""
    try:
        resource = resource_service.get_resource_by_id(resource_id)
        if not resource:
            raise HTTPException(status_code=404, detail="Resource not found")
        return resource
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching resource: {str(e)}")

@router.post("/{resource_id}/track")
async def track_resource_interaction(
    resource_id: str,
    action: str = Query(..., description="Action: view, complete, bookmark"),
    user_id: str = Query(default="keith", description="User ID")
):
    """Track user interaction with a resource"""
    try:
        valid_actions = ["view", "complete", "bookmark"]
        if action not in valid_actions:
            raise HTTPException(status_code=400, detail=f"Invalid action. Must be one of: {valid_actions}")
        
        success = resource_service.track_resource_interaction(user_id, resource_id, action)
        if not success:
            raise HTTPException(status_code=500, detail="Failed to track interaction")
        
        return {"message": f"Successfully tracked {action} for resource {resource_id}"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error tracking interaction: {str(e)}")

@router.get("/progress/{user_id}")
async def get_user_resource_progress(user_id: str = "keith"):
    """Get user's progress on all resources"""
    try:
        progress = resource_service.get_user_resource_progress(user_id)
        return progress
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching user progress: {str(e)}")

@router.get("/categories/list", response_model=List[str])
async def get_resource_categories():
    """Get all available resource categories"""
    return [category.value for category in ResourceCategory]

@router.get("/types/list", response_model=List[str])
async def get_resource_types():
    """Get all available resource types"""
    return [resource_type.value for resource_type in ResourceType]

@router.get("/quick-tips", response_model=List[Resource])
async def get_quick_tips(
    limit: int = Query(default=5, ge=1, le=10, description="Number of quick tips"),
    user_id: str = Query(default="keith", description="User ID for personalization")
):
    """Get quick tips (resources that take 5 minutes or less)"""
    try:
        # Get all resources
        request = ResourceRequest(limit=50)
        response = resource_service.get_resources(request, user_id)
        
        # Filter for quick resources (5 minutes or less)
        quick_tips = [r for r in response.resources if r.estimated_time_minutes <= 5]
        
        # Sort by relevance if we have recommendations
        if response.personalized_recommendations:
            rec_map = {rec.resource_id: rec.relevance_score for rec in response.personalized_recommendations}
            quick_tips.sort(key=lambda r: rec_map.get(r.id, 0), reverse=True)
        
        return quick_tips[:limit]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching quick tips: {str(e)}")

@router.get("/search")
async def search_resources(
    q: str = Query(..., description="Search query"),
    category: Optional[ResourceCategory] = Query(None, description="Filter by category"),
    limit: int = Query(default=10, ge=1, le=30, description="Number of results")
):
    """Search resources by title, description, or content"""
    try:
        # Get all resources
        request = ResourceRequest(category=category, limit=100)
        response = resource_service.get_resources(request)
        
        # Simple text search
        query_lower = q.lower()
        matching_resources = []
        
        for resource in response.resources:
            if (query_lower in resource.title.lower() or 
                query_lower in resource.description.lower() or
                query_lower in resource.content.lower() or
                any(query_lower in tag.lower() for tag in resource.tags)):
                matching_resources.append(resource)
        
        return matching_resources[:limit]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error searching resources: {str(e)}")