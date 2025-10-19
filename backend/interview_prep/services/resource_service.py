import json
import os
import uuid
from datetime import datetime
from typing import List, Optional, Dict, Any
from random import shuffle

from ..models.resource_models import (
    Resource, ResourceType, ResourceCategory, DifficultyLevel,
    PersonalizedRecommendation, ResourceCollection, UserResourceProgress,
    ResourceRequest, ResourceResponse
)
from .history_service import HistoryService

class ResourceService:
    """Service for managing practice resources and recommendations"""
    
    def __init__(self):
        self.history_service = HistoryService()
        self.data_dir = os.path.join(os.path.dirname(__file__), "../data")
        self.resources_file = os.path.join(self.data_dir, "resources.json")
        self.user_progress_file = os.path.join(self.data_dir, "resource_progress.json")
        
        # Ensure data directory exists
        os.makedirs(self.data_dir, exist_ok=True)
        
        # Initialize resources if not exists
        self._initialize_resources()
    
    def get_resources(self, request: ResourceRequest, user_id: str = "keith") -> ResourceResponse:
        """Get resources with optional filtering and personalization"""
        all_resources = self._load_resources()
        
        # Apply filters
        filtered_resources = []
        for resource in all_resources:
            if request.category and resource.category != request.category:
                continue
            if request.resource_type and resource.resource_type != request.resource_type:
                continue
            if request.difficulty and resource.difficulty != request.difficulty and resource.difficulty != DifficultyLevel.ALL_LEVELS:
                continue
            if request.cs_field and request.cs_field not in resource.cs_fields and resource.cs_fields:
                continue
            
            filtered_resources.append(resource)
        
        # Get personalized recommendations
        user_progress = self.history_service.get_user_progress(user_id)
        recommendations = self._generate_recommendations(filtered_resources, user_progress)
        
        # Sort by relevance if we have recommendations
        if recommendations:
            rec_map = {rec.resource_id: rec for rec in recommendations}
            filtered_resources.sort(key=lambda r: rec_map.get(r.id, PersonalizedRecommendation(
                resource_id=r.id, resource=r, relevance_score=0, reason=""
            )).relevance_score, reverse=True)
        
        # Apply limit
        limited_resources = filtered_resources[:request.limit]
        
        # Get featured collection
        featured_collection = self._get_featured_collection(user_progress)
        
        return ResourceResponse(
            resources=limited_resources,
            total_count=len(filtered_resources),
            personalized_recommendations=recommendations[:5],  # Top 5
            featured_collection=featured_collection
        )
    
    def get_resource_by_id(self, resource_id: str) -> Optional[Resource]:
        """Get a specific resource by ID"""
        resources = self._load_resources()
        return next((r for r in resources if r.id == resource_id), None)
    
    def get_collections(self) -> List[ResourceCollection]:
        """Get all resource collections"""
        return self._generate_collections()
    
    def track_resource_interaction(self, user_id: str, resource_id: str, action: str) -> bool:
        """Track user interaction with a resource"""
        try:
            progress_data = self._load_user_progress()
            
            if user_id not in progress_data:
                progress_data[user_id] = {}
            
            if resource_id not in progress_data[user_id]:
                progress_data[user_id][resource_id] = UserResourceProgress(
                    user_id=user_id,
                    resource_id=resource_id
                ).dict()
            
            progress = UserResourceProgress(**progress_data[user_id][resource_id])
            
            # Update based on action
            if action == "view":
                progress.viewed = True
                progress.viewed_at = datetime.now()
            elif action == "complete":
                progress.completed = True
                progress.completed_at = datetime.now()
            elif action == "bookmark":
                progress.bookmarked = True
            
            progress_data[user_id][resource_id] = progress.dict()
            
            # Save updated progress
            with open(self.user_progress_file, 'w') as f:
                json.dump(progress_data, f, indent=2, default=str)
            
            return True
        except Exception as e:
            print(f"Error tracking resource interaction: {e}")
            return False
    
    def get_user_resource_progress(self, user_id: str) -> Dict[str, UserResourceProgress]:
        """Get user's progress on all resources"""
        progress_data = self._load_user_progress()
        if user_id not in progress_data:
            return {}
        
        return {
            resource_id: UserResourceProgress(**data) 
            for resource_id, data in progress_data[user_id].items()
        }
    
    def _load_resources(self) -> List[Resource]:
        """Load all resources from storage"""
        try:
            with open(self.resources_file, 'r') as f:
                resources_data = json.load(f)
                return [Resource(**r) for r in resources_data]
        except (FileNotFoundError, json.JSONDecodeError):
            return self._get_default_resources()
    
    def _load_user_progress(self) -> Dict[str, Any]:
        """Load user progress data"""
        try:
            with open(self.user_progress_file, 'r') as f:
                return json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            return {}
    
    def _initialize_resources(self):
        """Initialize resources if they don't exist"""
        if not os.path.exists(self.resources_file):
            resources = self._get_default_resources()
            with open(self.resources_file, 'w') as f:
                json.dump([r.dict() for r in resources], f, indent=2, default=str)
    
    def _generate_recommendations(self, resources: List[Resource], user_progress) -> List[PersonalizedRecommendation]:
        """Generate personalized recommendations based on user progress"""
        recommendations = []
        
        # Analyze user's weak areas from recent sessions
        recent_sessions = self.history_service.get_recent_sessions(10)
        weak_areas = self._identify_weak_areas(recent_sessions)
        strong_areas = self._identify_strong_areas(recent_sessions)
        
        for resource in resources:
            relevance_score = 0.1  # Base score
            reasons = []
            
            # Higher relevance for resources targeting weak areas
            if any(area in resource.tags or area in resource.description.lower() for area in weak_areas):
                relevance_score += 0.4
                reasons.append(f"addresses your improvement area: {weak_areas[0] if weak_areas else 'communication'}")
            
            # Moderate relevance for advancing strong areas
            if any(area in resource.tags or area in resource.description.lower() for area in strong_areas):
                relevance_score += 0.2
                reasons.append("builds on your strengths")
            
            # Beginner resources for users with low average scores
            if user_progress.average_score < 5 and resource.difficulty == DifficultyLevel.BEGINNER:
                relevance_score += 0.3
                reasons.append("perfect for building fundamentals")
            
            # Advanced resources for high performers
            elif user_progress.average_score > 7 and resource.difficulty == DifficultyLevel.ADVANCED:
                relevance_score += 0.3
                reasons.append("challenges your advanced skills")
            
            # Boost for resources matching user's active CS fields
            user_fields = self._get_user_active_fields(recent_sessions)
            if any(field in resource.cs_fields for field in user_fields):
                relevance_score += 0.2
                reasons.append(f"relevant to your focus on {user_fields[0] if user_fields else 'your interests'}")
            
            # Boost quick resources for busy users
            if resource.estimated_time_minutes <= 5:
                relevance_score += 0.1
                reasons.append("quick read for busy schedule")
            
            if relevance_score > 0.3:  # Only recommend if reasonably relevant
                recommendations.append(PersonalizedRecommendation(
                    resource_id=resource.id,
                    resource=resource,
                    relevance_score=min(relevance_score, 1.0),
                    reason=reasons[0] if reasons else "recommended for you",
                    priority=1 if relevance_score > 0.7 else 2 if relevance_score > 0.5 else 3
                ))
        
        # Sort by relevance score
        recommendations.sort(key=lambda x: x.relevance_score, reverse=True)
        return recommendations
    
    def _identify_weak_areas(self, sessions) -> List[str]:
        """Identify areas where user needs improvement"""
        weak_areas = []
        
        if not sessions:
            return ["communication", "structure", "technical accuracy"]
        
        # Analyze common improvement areas from AI feedback
        improvement_mentions = {}
        for session in sessions:
            for improvement in session.key_improvements:
                area = improvement.lower()
                if "communication" in area or "clarity" in area:
                    improvement_mentions["communication"] = improvement_mentions.get("communication", 0) + 1
                elif "structure" in area or "organization" in area:
                    improvement_mentions["structure"] = improvement_mentions.get("structure", 0) + 1
                elif "technical" in area or "accuracy" in area:
                    improvement_mentions["technical accuracy"] = improvement_mentions.get("technical accuracy", 0) + 1
                elif "completeness" in area or "depth" in area:
                    improvement_mentions["completeness"] = improvement_mentions.get("completeness", 0) + 1
        
        # Return most mentioned areas
        sorted_areas = sorted(improvement_mentions.items(), key=lambda x: x[1], reverse=True)
        return [area for area, count in sorted_areas[:3]]
    
    def _identify_strong_areas(self, sessions) -> List[str]:
        """Identify user's strong areas"""
        if not sessions:
            return []
        
        # Find categories where user consistently scores well
        category_scores = {}
        for session in sessions:
            if session.final_score >= 7:  # Good performance
                category = session.question_category
                if category not in category_scores:
                    category_scores[category] = []
                category_scores[category].append(session.final_score)
        
        # Calculate averages and find strong categories
        strong_categories = []
        for category, scores in category_scores.items():
            if len(scores) >= 2 and sum(scores) / len(scores) >= 7:
                strong_categories.append(category)
        
        return strong_categories
    
    def _get_user_active_fields(self, sessions) -> List[str]:
        """Get CS fields user has been practicing"""
        if not sessions:
            return []
        
        field_counts = {}
        for session in sessions:
            field = session.question_category
            field_counts[field] = field_counts.get(field, 0) + 1
        
        # Return most practiced fields
        sorted_fields = sorted(field_counts.items(), key=lambda x: x[1], reverse=True)
        return [field for field, count in sorted_fields[:3]]
    
    def _get_featured_collection(self, user_progress) -> Optional[ResourceCollection]:
        """Get a featured collection based on user progress"""
        collections = self._generate_collections()
        
        if not collections:
            return None
        
        # Choose collection based on user level
        if user_progress.average_score < 4:
            # Beginner - focus on fundamentals
            featured = next((c for c in collections if c.difficulty == DifficultyLevel.BEGINNER), collections[0])
        elif user_progress.average_score > 7:
            # Advanced - focus on advanced topics
            featured = next((c for c in collections if c.difficulty == DifficultyLevel.ADVANCED), collections[0])
        else:
            # Intermediate - general guidance
            featured = next((c for c in collections if c.difficulty == DifficultyLevel.INTERMEDIATE), collections[0])
        
        return featured
    
    def _generate_collections(self) -> List[ResourceCollection]:
        """Generate resource collections"""
        resources = self._load_resources()
        
        collections = []
        
        # Beginner Interview Prep Collection
        beginner_resources = [r for r in resources if r.difficulty == DifficultyLevel.BEGINNER][:5]
        if beginner_resources:
            collections.append(ResourceCollection(
                id="beginner-interview-prep",
                title="Interview Fundamentals",
                description="Essential resources for interview preparation beginners",
                resources=beginner_resources,
                category=ResourceCategory.PREPARATION,
                difficulty=DifficultyLevel.BEGINNER,
                estimated_total_time=sum(r.estimated_time_minutes for r in beginner_resources)
            ))
        
        # Communication Skills Collection
        comm_resources = [r for r in resources if r.category == ResourceCategory.COMMUNICATION][:4]
        if comm_resources:
            collections.append(ResourceCollection(
                id="communication-mastery",
                title="Communication Mastery",
                description="Improve your interview communication skills",
                resources=comm_resources,
                category=ResourceCategory.COMMUNICATION,
                difficulty=DifficultyLevel.ALL_LEVELS,
                estimated_total_time=sum(r.estimated_time_minutes for r in comm_resources)
            ))
        
        # Technical Interview Collection
        tech_resources = [r for r in resources if r.category == ResourceCategory.TECHNICAL][:4]
        if tech_resources:
            collections.append(ResourceCollection(
                id="technical-excellence",
                title="Technical Interview Excellence",
                description="Master technical interview questions and approaches",
                resources=tech_resources,
                category=ResourceCategory.TECHNICAL,
                difficulty=DifficultyLevel.INTERMEDIATE,
                estimated_total_time=sum(r.estimated_time_minutes for r in tech_resources)
            ))
        
        return collections
    
    def _get_default_resources(self) -> List[Resource]:
        """Get comprehensive default resources"""
        resources = []
        
        # === BEHAVIORAL INTERVIEW RESOURCES ===
        resources.extend([
            Resource(
                id=str(uuid.uuid4()),
                title="STAR Method Framework",
                description="Master the Situation, Task, Action, Result method for behavioral questions",
                content="""The STAR method is your secret weapon for behavioral interviews:

**Situation**: Set the context with specific details
• When and where did this happen?
• Who was involved?
• What were the circumstances?

**Task**: Describe your responsibility
• What was your role?
• What needed to be accomplished?
• What was at stake?

**Action**: Explain what you did
• What specific steps did you take?
• How did you approach the problem?
• What skills did you use?

**Result**: Share the outcome
• What was achieved?
• What did you learn?
• How did it benefit the team/company?

**Pro Tips:**
• Use recent examples (within 2 years)
• Quantify results when possible
• Practice 5-7 strong STAR stories
• Prepare stories for different themes (leadership, teamwork, conflict resolution)""",
                resource_type=ResourceType.TEMPLATE,
                category=ResourceCategory.BEHAVIORAL,
                difficulty=DifficultyLevel.ALL_LEVELS,
                estimated_time_minutes=8,
                tags=["star method", "behavioral questions", "storytelling", "framework"],
                cs_fields=["frontend", "backend", "full_stack", "mobile_development", "devops"]
            ),
            
            Resource(
                id=str(uuid.uuid4()),
                title="Common Behavioral Questions & Approaches",
                description="Strategic approaches to the most frequently asked behavioral questions",
                content="""**Leadership & Initiative:**
• "Tell me about a time you led a project" → Focus on team coordination, decision-making, and results
• "Describe a time you took initiative" → Show proactive problem-solving and ownership

**Teamwork & Collaboration:**
• "Tell me about a challenging team situation" → Demonstrate conflict resolution and communication
• "How do you handle disagreements?" → Show respect, listening skills, and compromise

**Problem-Solving:**
• "Describe a difficult technical challenge" → Walk through your analytical process
• "Tell me about a time you failed" → Show learning, growth, and resilience

**Adaptability:**
• "How do you handle changing requirements?" → Show flexibility and positive attitude
• "Tell me about learning something new" → Demonstrate curiosity and learning ability

**Key Success Factors:**
✅ Be specific and detailed
✅ Focus on your individual contributions
✅ Show growth and learning
✅ Connect to the role you're applying for
✅ Practice out loud before interviews""",
                resource_type=ResourceType.GUIDE,
                category=ResourceCategory.BEHAVIORAL,
                difficulty=DifficultyLevel.BEGINNER,
                estimated_time_minutes=12,
                tags=["behavioral questions", "examples", "preparation", "common questions"],
                cs_fields=["frontend", "backend", "full_stack", "mobile_development", "devops", "security"]
            )
        ])
        
        # === TECHNICAL INTERVIEW RESOURCES ===
        resources.extend([
            Resource(
                id=str(uuid.uuid4()),
                title="Technical Problem-Solving Framework",
                description="Systematic approach to solving technical interview problems",
                content="""**The UMPIRE Method for Technical Problems:**

**U - Understand**: Clarify the problem
• Ask clarifying questions
• Identify inputs, outputs, and constraints
• Confirm edge cases

**M - Match**: Connect to known patterns
• What algorithms or data structures apply?
• Have you seen similar problems?
• What's the most relevant approach?

**P - Plan**: Design your solution
• Outline your approach step-by-step
• Consider time/space complexity
• Think about edge cases

**I - Implement**: Write clean code
• Start with a simple version
• Use meaningful variable names
• Add comments for complex logic

**R - Review**: Test and optimize
• Walk through with example inputs
• Check edge cases
• Optimize if needed

**E - Evaluate**: Discuss trade-offs
• Time and space complexity
• Alternative approaches
• Real-world considerations

**Communication Tips:**
• Think out loud throughout
• Explain your reasoning
• Ask for feedback
• Stay calm and methodical""",
                resource_type=ResourceType.TEMPLATE,
                category=ResourceCategory.TECHNICAL,
                difficulty=DifficultyLevel.ALL_LEVELS,
                estimated_time_minutes=10,
                tags=["problem solving", "technical interviews", "algorithm", "framework"],
                cs_fields=["frontend", "backend", "full_stack", "data_structures_algorithms"]
            ),
            
            Resource(
                id=str(uuid.uuid4()),
                title="System Design Interview Essentials",
                description="Key concepts and approach for system design discussions",
                content="""**System Design Interview Process:**

**1. Clarify Requirements (5-10 minutes)**
• Functional requirements: What features?
• Non-functional: Scale, performance, reliability
• Constraints: Users, data size, traffic

**2. High-Level Design (10-15 minutes)**
• Start simple: client → server → database
• Add major components: load balancer, cache, CDN
• Sketch the overall architecture

**3. Deep Dive (15-20 minutes)**
• Database design and choice (SQL vs NoSQL)
• API design and protocols
• Caching strategies
• Data flow and processing

**4. Scale and Optimize (5-10 minutes)**
• Identify bottlenecks
• Horizontal vs vertical scaling
• Monitoring and alerting

**Key Components to Know:**
• Load balancers (L4 vs L7)
• Databases (SQL, NoSQL, NewSQL)
• Caching (Redis, Memcached, CDN)
• Message queues (Kafka, RabbitMQ)
• Microservices architecture

**Remember:**
• No perfect solution exists
• Trade-offs are expected
• Ask questions throughout
• Focus on fundamentals over complex details""",
                resource_type=ResourceType.GUIDE,
                category=ResourceCategory.SYSTEM_DESIGN,
                difficulty=DifficultyLevel.INTERMEDIATE,
                estimated_time_minutes=15,
                tags=["system design", "architecture", "scalability", "database"],
                cs_fields=["backend", "full_stack", "devops", "system_design"]
            )
        ])
        
        # === COMMUNICATION RESOURCES ===
        resources.extend([
            Resource(
                id=str(uuid.uuid4()),
                title="Clear Technical Communication",
                description="How to explain complex technical concepts simply and effectively",
                content="""**The Art of Technical Communication:**

**Start with the Big Picture**
• Begin with context and purpose
• Explain why before how
• Use analogies when helpful

**Structure Your Explanation**
• Break complex topics into logical chunks
• Use the "inverted pyramid" - most important first
• Number your points for clarity

**Adapt to Your Audience**
• Gauge technical background
• Adjust vocabulary accordingly
• Check for understanding frequently

**Use Visual Aids**
• Draw diagrams when possible
• Use concrete examples
• Gestures can help explain concepts

**Common Mistakes to Avoid:**
❌ Jumping straight into implementation details
❌ Using too much jargon without explanation
❌ Speaking too fast when nervous
❌ Assuming prior knowledge

**Practice Scenarios:**
• Explain recursion to a non-programmer
• Describe your favorite project's architecture
• Walk through debugging a complex issue
• Justify a technology choice

**Key Phrases:**
• "Let me break this down..."
• "The key insight is..."
• "To put it simply..."
• "Does that make sense so far?"

Remember: Great engineers make complex things seem simple!""",
                resource_type=ResourceType.GUIDE,
                category=ResourceCategory.COMMUNICATION,
                difficulty=DifficultyLevel.ALL_LEVELS,
                estimated_time_minutes=8,
                tags=["communication", "explanation", "technical concepts", "clarity"],
                cs_fields=["frontend", "backend", "full_stack", "mobile_development", "devops"]
            ),
            
            Resource(
                id=str(uuid.uuid4()),
                title="Interview Body Language & Presence",
                description="Non-verbal communication tips for confident interview performance",
                content="""**Project Confidence Through Body Language:**

**Before the Interview:**
• Power pose for 2 minutes (hands on hips, chest open)
• Practice firm handshake
• Prepare your "elevator pitch" posture

**During Virtual Interviews:**
• Camera at eye level
• Good lighting on your face
• Minimize distracting background
• Look at camera, not screen, when speaking

**In-Person Presence:**
• Arrive 10-15 minutes early
• Maintain good posture throughout
• Use open gestures (avoid crossing arms)
• Lean slightly forward to show engagement

**Voice and Speech:**
• Speak clearly and at moderate pace
• Use pauses for emphasis
• Vary your tone to maintain interest
• Project confidence in your voice

**Managing Nerves:**
• Deep breathing (4-7-8 technique)
• Ground yourself (feel feet on floor)
• Focus on the conversation, not judgment
• Remember: they want you to succeed!

**Active Listening Signals:**
• Nod appropriately
• Maintain appropriate eye contact
• Ask follow-up questions
• Summarize what you heard

**Red Flags to Avoid:**
❌ Fidgeting or tapping
❌ Looking down frequently
❌ Monotone delivery
❌ Interrupting the interviewer

Your presence speaks before you do!""",
                resource_type=ResourceType.TIP,
                category=ResourceCategory.COMMUNICATION,
                difficulty=DifficultyLevel.BEGINNER,
                estimated_time_minutes=6,
                tags=["body language", "confidence", "presence", "virtual interviews"],
                cs_fields=["frontend", "backend", "full_stack", "mobile_development", "devops", "security"]
            )
        ])
        
        # === PREPARATION RESOURCES ===
        resources.extend([
            Resource(
                id=str(uuid.uuid4()),
                title="Interview Preparation Checklist",
                description="Complete checklist to ensure you're fully prepared for any interview",
                content="""**1 Week Before:**
□ Research the company thoroughly
□ Study the job description and requirements
□ Prepare STAR method stories (5-7 examples)
□ Review technical fundamentals
□ Practice coding problems daily
□ Prepare thoughtful questions to ask

**3 Days Before:**
□ Review your resume and portfolio
□ Practice explaining your projects
□ Do mock interviews with friends/family
□ Prepare your outfit
□ Plan your route and timing

**Day Before:**
□ Review company recent news/updates
□ Organize documents and materials
□ Get good night's sleep (7-8 hours)
□ Prepare healthy breakfast
□ Set up technology for virtual interviews

**Day Of:**
□ Eat nutritious breakfast
□ Arrive 10-15 minutes early
□ Bring extra copies of resume
□ Have notebook and pen ready
□ Turn off phone notifications

**Questions to Prepare:**
• Why do you want to work here?
• Where do you see yourself in 5 years?
• What's your greatest strength/weakness?
• Why are you leaving your current role?
• Tell me about a challenging project

**Documents to Bring:**
□ Multiple copies of resume
□ Portfolio or work samples
□ List of references
□ Questions for the interviewer
□ Notebook for taking notes

**Technology Check (Virtual):**
□ Test camera and microphone
□ Stable internet connection
□ Backup plan (phone hotspot)
□ Quiet, professional environment
□ All applications closed except interview platform

Preparation builds confidence!""",
                resource_type=ResourceType.CHECKLIST,
                category=ResourceCategory.PREPARATION,
                difficulty=DifficultyLevel.ALL_LEVELS,
                estimated_time_minutes=5,
                tags=["preparation", "checklist", "organization", "timeline"],
                cs_fields=["frontend", "backend", "full_stack", "mobile_development", "devops", "security"]
            ),
            
            Resource(
                id=str(uuid.uuid4()),
                title="Company Research Strategy",
                description="How to research companies effectively and stand out with your knowledge",
                content="""**Essential Research Areas:**

**Company Basics:**
• Mission, vision, and values
• Recent news and announcements
• Company size and growth stage
• Key products and services
• Competitive landscape

**Technical Stack:**
• Technologies they use
• Engineering blog posts
• Open source contributions
• Architecture decisions
• Recent tech initiatives

**Culture and People:**
• Employee reviews (Glassdoor, Blind)
• LinkedIn employee profiles
• Company social media presence
• DEI initiatives and values
• Remote work policies

**Financial Health:**
• Revenue and funding (if public)
• Recent investments or acquisitions
• Market position and growth
• Business model understanding

**Where to Research:**
• Company website and blog
• LinkedIn company page
• Crunchbase for startup info
• GitHub for technical projects
• News articles and press releases
• Employee interviews and podcasts

**Questions This Research Enables:**
• "I saw your recent announcement about X..."
• "Your engineering blog post on Y was fascinating..."
• "How does your team approach Z challenge?"
• "What excited you most about joining this company?"

**Red Flags to Watch For:**
❌ High employee turnover
❌ Consistent negative reviews
❌ Lack of diversity
❌ Unclear business model
❌ Toxic culture reports

**Turning Research into Interview Gold:**
• Reference specific company achievements
• Ask informed questions about challenges
• Connect your experience to their needs
• Show genuine interest in their mission

Knowledge demonstrates genuine interest!""",
                resource_type=ResourceType.GUIDE,
                category=ResourceCategory.PREPARATION,
                difficulty=DifficultyLevel.INTERMEDIATE,
                estimated_time_minutes=12,
                tags=["company research", "preparation", "due diligence", "culture"],
                cs_fields=["frontend", "backend", "full_stack", "mobile_development", "devops", "security"]
            )
        ])
        
        # === CODING INTERVIEW RESOURCES ===
        resources.extend([
            Resource(
                id=str(uuid.uuid4()),
                title="Coding Interview Best Practices",
                description="Proven strategies for excelling in coding interviews",
                content="""**Before You Code:**

**Understand the Problem (5 minutes)**
• Read the problem twice
• Ask clarifying questions
• Identify inputs, outputs, constraints
• Work through examples manually

**Plan Your Approach (3-5 minutes)**
• Discuss multiple approaches
• Choose the most appropriate one
• Estimate time/space complexity
• Consider edge cases

**Code Like a Pro:**
• Use descriptive variable names
• Write clean, readable code
• Add comments for complex logic
• Use helper functions when appropriate

**Testing Strategy:**
• Walk through with provided examples
• Test edge cases (empty input, single element)
• Consider negative scenarios
• Trace through your logic step by step

**Optimization Tips:**
• Start with a working solution
• Optimize only if asked or time permits
• Explain trade-offs clearly
• Consider different data structures

**Common Patterns to Master:**
• Two pointers technique
• Sliding window
• Hash maps for lookup
• Stack for parsing/validation
• Queue for BFS
• Recursion and dynamic programming

**Communication During Coding:**
• Explain your thought process
• Narrate what you're writing
• Ask for feedback on your approach
• Stay calm if you get stuck

**If You Get Stuck:**
• Step back and restate the problem
• Try a simpler version first
• Ask for a hint
• Think out loud about alternatives

**Time Management:**
• Aim for solution in 20-25 minutes
• Leave 5-10 minutes for testing
• Don't optimize prematurely
• It's okay to start with brute force

The goal is clear thinking under pressure!""",
                resource_type=ResourceType.GUIDE,
                category=ResourceCategory.CODING,
                difficulty=DifficultyLevel.INTERMEDIATE,
                estimated_time_minutes=10,
                tags=["coding interview", "algorithms", "best practices", "strategy"],
                cs_fields=["frontend", "backend", "full_stack", "data_structures_algorithms"]
            ),
            
            Resource(
                id=str(uuid.uuid4()),
                title="Quick Reference: Data Structures & Algorithms",
                description="Essential DS&A concepts with time complexities for interviews",
                content="""**Arrays & Strings:**
• Access: O(1), Search: O(n), Insert/Delete: O(n)
• Two pointers, sliding window techniques
• String manipulation and parsing

**Linked Lists:**
• Access/Search: O(n), Insert/Delete: O(1)
• Fast/slow pointers for cycle detection
• Reverse linked list pattern

**Stacks & Queues:**
• All operations: O(1)
• Stack: LIFO, parentheses matching, expression evaluation
• Queue: FIFO, BFS, sliding window maximum

**Hash Tables:**
• Average case all operations: O(1)
• Trade space for time
• Handle collisions with chaining or open addressing

**Trees & Graphs:**
• Binary Tree: Insert/Delete/Search: O(log n) balanced, O(n) worst
• DFS: recursion or stack, O(V + E)
• BFS: queue, O(V + E), shortest path in unweighted

**Sorting Algorithms:**
• Quick Sort: O(n log n) average, O(n²) worst
• Merge Sort: O(n log n) always, stable
• Heap Sort: O(n log n), in-place

**Dynamic Programming:**
• Overlapping subproblems + optimal substructure
• Memoization (top-down) vs tabulation (bottom-up)
• Classic: Fibonacci, knapsack, longest subsequence

**Key Problem Patterns:**
• Two Sum → Hash map for O(1) lookup
• Reverse linked list → Iterative with 3 pointers
• Valid parentheses → Stack for matching
• Binary tree traversal → DFS recursive/iterative
• Graph shortest path → BFS or Dijkstra

**Space-Time Trade-offs:**
• Can you reduce time complexity with extra space?
• Can you solve in-place to reduce space?
• When is O(n) space acceptable vs O(1)?

**Quick Complexity Reference:**
• O(1) - Hash map access, array index
• O(log n) - Binary search, balanced tree
• O(n) - Linear scan, simple graph traversal
• O(n log n) - Efficient sorting, divide & conquer
• O(n²) - Nested loops, naive sorting

Practice these patterns daily!""",
                resource_type=ResourceType.TEMPLATE,
                category=ResourceCategory.CODING,
                difficulty=DifficultyLevel.ADVANCED,
                estimated_time_minutes=8,
                tags=["data structures", "algorithms", "complexity", "reference", "cheat sheet"],
                cs_fields=["backend", "full_stack", "data_structures_algorithms"]
            )
        ])
        
        # === GENERAL TIPS ===
        resources.extend([
            Resource(
                id=str(uuid.uuid4()),
                title="Handling Interview Anxiety",
                description="Practical techniques for managing nerves and staying confident",
                content="""**Pre-Interview Anxiety Management:**

**Physical Preparation:**
• Exercise regularly (releases endorphins)
• Practice deep breathing (4-7-8 technique)
• Get adequate sleep (7-8 hours)
• Eat balanced meals, avoid excessive caffeine

**Mental Preparation:**
• Visualize successful interview scenarios
• Practice positive self-talk
• Prepare for common questions
• Remember: you're evaluating them too!

**Day-of Strategies:**
• Arrive early but not too early (10-15 minutes)
• Listen to calming music beforehand
• Review key points briefly, don't cram
• Use bathroom and check appearance

**During the Interview:**
• Focus on breathing (slow, deep breaths)
• Take a moment to think before answering
• It's okay to ask for clarification
• Remember: silence while thinking is normal

**Reframe Your Mindset:**
• "I'm having a conversation" vs "I'm being judged"
• "I'm learning about this role" vs "I must impress them"
• "They want me to succeed" vs "They're trying to catch me"
• "I have valuable skills to offer" vs "I hope I'm good enough"

**Common Anxiety Triggers & Solutions:**
• Blank mind → Prepare and practice key stories
• Imposter syndrome → List your genuine accomplishments
• Fear of technical questions → Practice coding out loud
• Worry about salary negotiation → Research and prepare ranges

**Emergency Calm-Down Techniques:**
• 5-4-3-2-1 grounding (5 things you see, 4 you hear, etc.)
• Clench and release fists under the table
• Smile genuinely (releases endorphins)
• Focus on your feet touching the ground

**After Difficult Questions:**
• "That's a great question, let me think..."
• "I want to give you a thoughtful answer..."
• "Could you clarify what you're looking for?"
• "I'm not sure about X, but here's how I'd approach it..."

**Remember:**
• Every experienced person has felt this way
• Nervousness shows you care about the opportunity
• Authentic enthusiasm is more valuable than perfection
• The right company will appreciate your genuine self

Your anxiety doesn't define your abilities!""",
                resource_type=ResourceType.TIP,
                category=ResourceCategory.GENERAL,
                difficulty=DifficultyLevel.ALL_LEVELS,
                estimated_time_minutes=7,
                tags=["anxiety", "confidence", "mental health", "mindset", "stress management"],
                cs_fields=["frontend", "backend", "full_stack", "mobile_development", "devops", "security"]
            ),
            
            Resource(
                id=str(uuid.uuid4()),
                title="Questions to Ask Your Interviewer",
                description="Strategic questions that demonstrate your interest and help you evaluate the role",
                content="""**Questions About the Role:**
• "What does a typical day/week look like in this position?"
• "What are the biggest challenges facing the team right now?"
• "How do you measure success in this role?"
• "What opportunities are there for growth and learning?"
• "Who would I be working most closely with?"

**Technical & Process Questions:**
• "What's your development process like? (CI/CD, code reviews, etc.)"
• "How do you handle technical debt and refactoring?"
• "What tools and technologies does the team use daily?"
• "How do you approach testing and quality assurance?"
• "What's the architecture like for your main products?"

**Company Culture & Team:**
• "What do you enjoy most about working here?"
• "How would you describe the company culture?"
• "What does work-life balance look like on your team?"
• "How does the company support professional development?"
• "What's the most exciting project the team is working on?"

**Strategic & Business:**
• "What are the company's biggest priorities this year?"
• "How does this team contribute to the overall business goals?"
• "What are the biggest opportunities and challenges ahead?"
• "How has the company evolved in the past few years?"

**Management & Leadership:**
• "What's your management style?" (if interviewing with manager)
• "How do you provide feedback and support growth?"
• "How are decisions made within the team?"
• "What does career progression look like here?"

**Next Steps & Timeline:**
• "What are the next steps in the process?"
• "When do you hope to make a decision?"
• "Is there anything else I can provide to help with your decision?"
• "Are there any concerns about my background I could address?"

**Questions to Avoid (Save for Later):**
❌ Salary and benefits (unless they bring it up)
❌ Vacation time and PTO policies
❌ Remote work policies (unless relevant to role)
❌ Negative questions about company problems

**Power Questions That Impress:**
• "Based on our conversation, where do you see the biggest opportunity for impact?"
• "What would make someone exceptionally successful in this role?"
• "How do you see this role evolving as the company grows?"
• "What's something you wish you knew when you started here?"

**Preparation Tips:**
• Research company-specific questions
• Prepare 5-7 thoughtful questions
• Listen during interview for follow-up opportunities
• Take notes on their answers

Remember: You're interviewing them too!""",
                resource_type=ResourceType.TEMPLATE,
                category=ResourceCategory.GENERAL,
                difficulty=DifficultyLevel.ALL_LEVELS,
                estimated_time_minutes=6,
                tags=["questions", "strategy", "evaluation", "conversation"],
                cs_fields=["frontend", "backend", "full_stack", "mobile_development", "devops", "security"]
            )
        ])
        
        return resources