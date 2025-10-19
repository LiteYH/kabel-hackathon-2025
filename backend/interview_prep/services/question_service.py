import json
import uuid
from datetime import datetime
from typing import List, Optional, Dict
from interview_prep.models.question_models import (
    InterviewQuestion, QuestionCategory, QuestionFilter, 
    CSField, DifficultyLevel, QuestionType, ExpectedPoint
)

class QuestionService:
    def __init__(self):
        self.questions_data_path = "interview_prep/data/questions.json"
        self.categories_data_path = "interview_prep/data/categories.json"
        self._questions_cache: List[InterviewQuestion] = []
        self._categories_cache: List[QuestionCategory] = []
        self._load_seed_data()
    
    def _load_seed_data(self):
        """Load initial question data and categories"""
        # Create seed data if files don't exist
        try:
            with open(self.questions_data_path, 'r') as f:
                questions_data = json.load(f)
                self._questions_cache = [InterviewQuestion(**q) for q in questions_data]
        except FileNotFoundError:
            self._create_seed_questions()
            
        try:
            with open(self.categories_data_path, 'r') as f:
                categories_data = json.load(f)
                self._categories_cache = [QuestionCategory(**c) for c in categories_data]
        except FileNotFoundError:
            self._create_seed_categories()
    
    def _create_seed_questions(self):
        """Create initial question bank with CS field-specific questions"""
        seed_questions = [
            # Full-Stack Development Questions
            InterviewQuestion(
                id=str(uuid.uuid4()),
                prompt="Explain the difference between REST and GraphQL APIs. When would you choose one over the other?",
                cs_field=CSField.FULL_STACK,
                subcategory="API Design",
                question_type=QuestionType.TECHNICAL,
                difficulty=DifficultyLevel.INTERMEDIATE,
                expected_points=[
                    ExpectedPoint(
                        id="1", 
                        bullet_text="Compare request/response patterns",
                        explanation="REST uses multiple endpoints vs GraphQL single endpoint"
                    ),
                    ExpectedPoint(
                        id="2",
                        bullet_text="Discuss data fetching efficiency",
                        explanation="GraphQL allows precise data fetching, REST may over-fetch"
                    ),
                    ExpectedPoint(
                        id="3",
                        bullet_text="Consider caching and tooling ecosystem",
                        explanation="REST has mature caching, GraphQL has powerful dev tools"
                    )
                ],
                time_hint_minutes=5,
                tags=["API", "GraphQL", "REST", "architecture"],
                created_at=datetime.now().isoformat()
            ),
            
            InterviewQuestion(
                id=str(uuid.uuid4()),
                prompt="Describe a challenging project where you had to coordinate with multiple team members. How did you ensure success?",
                cs_field=CSField.IT_MANAGEMENT,
                subcategory="Team Leadership",
                question_type=QuestionType.BEHAVIORAL,
                difficulty=DifficultyLevel.INTERMEDIATE,
                expected_points=[
                    ExpectedPoint(
                        id="1",
                        bullet_text="Describe the challenging situation clearly",
                        explanation="Set context: team size, project complexity, timeline constraints"
                    ),
                    ExpectedPoint(
                        id="2",
                        bullet_text="Explain coordination strategies used",
                        explanation="Communication tools, meeting cadence, task delegation methods"
                    ),
                    ExpectedPoint(
                        id="3",
                        bullet_text="Quantify the successful outcomes",
                        explanation="Metrics: delivery time, quality measures, team satisfaction"
                    )
                ],
                time_hint_minutes=4,
                tags=["leadership", "teamwork", "project management", "communication"],
                created_at=datetime.now().isoformat()
            ),
            
            InterviewQuestion(
                id=str(uuid.uuid4()),
                prompt="Design a URL shortening service like bit.ly. Consider scalability for millions of users.",
                cs_field=CSField.SYSTEM_DESIGN,
                subcategory="Scalable Systems",
                question_type=QuestionType.SYSTEM_DESIGN,
                difficulty=DifficultyLevel.ADVANCED,
                expected_points=[
                    ExpectedPoint(
                        id="1",
                        bullet_text="Define requirements and scale estimates",
                        explanation="Read/write ratio, storage needs, performance targets"
                    ),
                    ExpectedPoint(
                        id="2", 
                        bullet_text="Design core components and data flow",
                        explanation="URL encoding, database schema, caching layers"
                    ),
                    ExpectedPoint(
                        id="3",
                        bullet_text="Address scalability and reliability concerns",
                        explanation="Load balancing, database sharding, monitoring"
                    )
                ],
                time_hint_minutes=15,
                tags=["system design", "scalability", "databases", "caching"],
                created_at=datetime.now().isoformat()
            ),
            
            InterviewQuestion(
                id=str(uuid.uuid4()),
                prompt="How would you optimize a React application that's experiencing slow performance?",
                cs_field=CSField.FRONTEND,
                subcategory="Performance Optimization",
                question_type=QuestionType.TECHNICAL,
                difficulty=DifficultyLevel.INTERMEDIATE,
                expected_points=[
                    ExpectedPoint(
                        id="1",
                        bullet_text="Identify performance bottlenecks",
                        explanation="Profiling tools, bundle analysis, runtime performance"
                    ),
                    ExpectedPoint(
                        id="2",
                        bullet_text="Apply React-specific optimizations",
                        explanation="Memo, useMemo, useCallback, code splitting"
                    ),
                    ExpectedPoint(
                        id="3",
                        bullet_text="Implement broader performance strategies",
                        explanation="Lazy loading, CDN usage, image optimization"
                    )
                ],
                time_hint_minutes=6,
                tags=["react", "performance", "optimization", "javascript"],
                created_at=datetime.now().isoformat()
            ),
            
            InterviewQuestion(
                id=str(uuid.uuid4()),
                prompt="Explain your approach to evaluating and selecting machine learning models for a new project.",
                cs_field=CSField.DATA_ML,
                subcategory="Model Selection",
                question_type=QuestionType.TECHNICAL,
                difficulty=DifficultyLevel.ADVANCED,
                expected_points=[
                    ExpectedPoint(
                        id="1",
                        bullet_text="Define problem type and success metrics",
                        explanation="Classification vs regression, business KPIs, model constraints"
                    ),
                    ExpectedPoint(
                        id="2",
                        bullet_text="Describe model comparison methodology", 
                        explanation="Cross-validation, baseline comparison, statistical significance"
                    ),
                    ExpectedPoint(
                        id="3",
                        bullet_text="Consider deployment and maintenance factors",
                        explanation="Inference speed, model interpretability, retraining needs"
                    )
                ],
                time_hint_minutes=8,
                tags=["machine learning", "model selection", "evaluation", "metrics"],
                created_at=datetime.now().isoformat()
            ),
            
            # Backend Development Question
            InterviewQuestion(
                id=str(uuid.uuid4()),
                prompt="Design a robust API rate limiting system that can handle millions of requests per minute. Explain your approach to implementation and scaling.",
                cs_field=CSField.BACKEND,
                subcategory="API Architecture",
                question_type=QuestionType.TECHNICAL,
                difficulty=DifficultyLevel.ADVANCED,
                expected_points=[
                    ExpectedPoint(
                        id="1",
                        bullet_text="Choose appropriate rate limiting algorithms",
                        explanation="Token bucket, sliding window, fixed window - pros/cons of each"
                    ),
                    ExpectedPoint(
                        id="2",
                        bullet_text="Discuss distributed rate limiting strategies",
                        explanation="Redis, database-based, or in-memory solutions for multi-server"
                    ),
                    ExpectedPoint(
                        id="3",
                        bullet_text="Handle edge cases and error responses",
                        explanation="Burst traffic, user feedback, graceful degradation"
                    )
                ],
                time_hint_minutes=7,
                tags=["backend", "rate limiting", "scalability", "api design"],
                created_at=datetime.now().isoformat()
            ),
            
            # Cybersecurity Question
            InterviewQuestion(
                id=str(uuid.uuid4()),
                prompt="You discover a potential SQL injection vulnerability in your web application. Walk me through your immediate response and long-term prevention strategy.",
                cs_field=CSField.CYBERSECURITY,
                subcategory="Vulnerability Response",
                question_type=QuestionType.SITUATIONAL,
                difficulty=DifficultyLevel.INTERMEDIATE,
                expected_points=[
                    ExpectedPoint(
                        id="1",
                        bullet_text="Immediate containment and assessment",
                        explanation="Isolate affected systems, assess scope, document evidence"
                    ),
                    ExpectedPoint(
                        id="2",
                        bullet_text="Implement secure coding practices",
                        explanation="Parameterized queries, input validation, principle of least privilege"
                    ),
                    ExpectedPoint(
                        id="3",
                        bullet_text="Establish ongoing security measures",
                        explanation="Security testing, code review processes, monitoring"
                    )
                ],
                time_hint_minutes=6,
                tags=["cybersecurity", "sql injection", "incident response", "prevention"],
                created_at=datetime.now().isoformat()
            ),
            
            # DevOps Question
            InterviewQuestion(
                id=str(uuid.uuid4()),
                prompt="Describe how you would set up a CI/CD pipeline for a microservices architecture with zero-downtime deployments.",
                cs_field=CSField.DEVOPS,
                subcategory="CI/CD Pipelines",
                question_type=QuestionType.TECHNICAL,
                difficulty=DifficultyLevel.ADVANCED,
                expected_points=[
                    ExpectedPoint(
                        id="1",
                        bullet_text="Design pipeline stages and automation",
                        explanation="Build, test, security scan, deploy stages with automated triggers"
                    ),
                    ExpectedPoint(
                        id="2",
                        bullet_text="Implement zero-downtime deployment strategies",
                        explanation="Blue-green, canary, rolling deployments - when to use each"
                    ),
                    ExpectedPoint(
                        id="3",
                        bullet_text="Handle microservices-specific challenges",
                        explanation="Service dependencies, versioning, rollback strategies"
                    )
                ],
                time_hint_minutes=8,
                tags=["devops", "ci/cd", "microservices", "deployment"],
                created_at=datetime.now().isoformat()
            ),
            
            # Mobile Development Question
            InterviewQuestion(
                id=str(uuid.uuid4()),
                prompt="Explain your approach to optimizing mobile app performance, particularly for low-end devices and poor network conditions.",
                cs_field=CSField.MOBILE,
                subcategory="Performance Optimization",
                question_type=QuestionType.TECHNICAL,
                difficulty=DifficultyLevel.INTERMEDIATE,
                expected_points=[
                    ExpectedPoint(
                        id="1",
                        bullet_text="Optimize for limited device resources",
                        explanation="Memory management, battery usage, CPU optimization strategies"
                    ),
                    ExpectedPoint(
                        id="2",
                        bullet_text="Handle poor network conditions",
                        explanation="Offline capabilities, caching, progressive loading, compression"
                    ),
                    ExpectedPoint(
                        id="3",
                        bullet_text="Implement performance monitoring",
                        explanation="Metrics tracking, crash reporting, user experience analytics"
                    )
                ],
                time_hint_minutes=6,
                tags=["mobile", "performance", "optimization", "offline"],
                created_at=datetime.now().isoformat()
            ),
            
            # QA/Testing Question
            InterviewQuestion(
                id=str(uuid.uuid4()),
                prompt="Design a comprehensive testing strategy for a financial trading platform where bugs could result in significant monetary losses.",
                cs_field=CSField.QA_TESTING,
                subcategory="Test Strategy",
                question_type=QuestionType.TECHNICAL,
                difficulty=DifficultyLevel.ADVANCED,
                expected_points=[
                    ExpectedPoint(
                        id="1",
                        bullet_text="Implement multi-layered testing approach",
                        explanation="Unit, integration, system, UAT - coverage for financial accuracy"
                    ),
                    ExpectedPoint(
                        id="2",
                        bullet_text="Design risk-based testing scenarios",
                        explanation="Edge cases, load testing, failover testing, data integrity"
                    ),
                    ExpectedPoint(
                        id="3",
                        bullet_text="Establish quality gates and monitoring",
                        explanation="Automated testing, regression suites, production monitoring"
                    )
                ],
                time_hint_minutes=7,
                tags=["qa", "testing", "financial", "strategy", "risk"],
                created_at=datetime.now().isoformat()
            )
        ]
        
        self._questions_cache = seed_questions
        self._save_questions_to_file()
    
    def _create_seed_categories(self):
        """Create CS field categories with metadata"""
        categories = [
            QuestionCategory(
                field=CSField.FULL_STACK,
                display_name="Full-Stack Development",
                description="End-to-end web development including frontend, backend, and deployment",
                subcategories=["API Design", "Frameworks", "Database Integration", "Deployment"],
                question_count=0
            ),
            QuestionCategory(
                field=CSField.BACKEND,
                display_name="Backend Engineering", 
                description="Server-side development, APIs, databases, and system architecture",
                subcategories=["API Development", "Database Design", "Microservices", "Performance"],
                question_count=0
            ),
            QuestionCategory(
                field=CSField.FRONTEND,
                display_name="Frontend Development",
                description="User interface development, frameworks, and user experience",
                subcategories=["React/Vue/Angular", "Performance Optimization", "Accessibility", "State Management"],
                question_count=0
            ),
            QuestionCategory(
                field=CSField.DATA_ML,
                display_name="Data Science & ML",
                description="Machine learning, data analysis, and statistical modeling",
                subcategories=["Model Selection", "Data Pipeline", "Feature Engineering", "MLOps"],
                question_count=0
            ),
            QuestionCategory(
                field=CSField.IT_MANAGEMENT,
                display_name="IT Management & Leadership",
                description="Technical leadership, project management, and team coordination",
                subcategories=["Team Leadership", "Project Management", "Stakeholder Communication", "Process Optimization"],
                question_count=0
            ),
            QuestionCategory(
                field=CSField.SYSTEM_DESIGN,
                display_name="System Design",
                description="Large-scale system architecture and scalability design",
                subcategories=["Scalable Systems", "Distributed Systems", "Database Architecture", "Performance"],
                question_count=0
            ),
            QuestionCategory(
                field=CSField.CYBERSECURITY,
                display_name="Cybersecurity",
                description="Information security, vulnerability assessment, and risk management",
                subcategories=["Vulnerability Response", "Security Architecture", "Threat Analysis", "Compliance"],
                question_count=0
            ),
            QuestionCategory(
                field=CSField.DEVOPS,
                display_name="DevOps & Infrastructure",
                description="Continuous integration, deployment automation, and infrastructure management",
                subcategories=["CI/CD Pipelines", "Infrastructure as Code", "Monitoring", "Cloud Architecture"],
                question_count=0
            ),
            QuestionCategory(
                field=CSField.MOBILE,
                display_name="Mobile Development",
                description="iOS, Android, and cross-platform mobile application development",
                subcategories=["Performance Optimization", "Native Development", "Cross-Platform", "UI/UX"],
                question_count=0
            ),
            QuestionCategory(
                field=CSField.QA_TESTING,
                display_name="QA & Testing",
                description="Quality assurance, test automation, and testing strategy",
                subcategories=["Test Strategy", "Automation", "Performance Testing", "Risk Management"],
                question_count=0
            )
        ]
        
        # Update question counts
        for category in categories:
            category.question_count = len([q for q in self._questions_cache if q.cs_field == category.field])
            
        self._categories_cache = categories
        self._save_categories_to_file()
    
    def _save_questions_to_file(self):
        """Save questions to JSON file"""
        import os
        os.makedirs(os.path.dirname(self.questions_data_path), exist_ok=True)
        
        with open(self.questions_data_path, 'w') as f:
            json.dump([q.dict() for q in self._questions_cache], f, indent=2)
    
    def _save_categories_to_file(self):
        """Save categories to JSON file"""
        import os
        os.makedirs(os.path.dirname(self.categories_data_path), exist_ok=True)
        
        with open(self.categories_data_path, 'w') as f:
            json.dump([c.dict() for c in self._categories_cache], f, indent=2)
    
    def get_all_categories(self) -> List[QuestionCategory]:
        """Get all CS field categories"""
        return self._categories_cache
    
    def get_questions(
        self, 
        filters: Optional[QuestionFilter] = None,
        page: int = 1,
        per_page: int = 20,
        sort_by: str = "difficulty"
    ) -> tuple[List[InterviewQuestion], int]:
        """Get filtered and paginated questions"""
        
        questions = self._questions_cache.copy()
        
        # Apply filters
        if filters:
            if filters.cs_field:
                questions = [q for q in questions if q.cs_field == filters.cs_field]
            if filters.difficulty:
                questions = [q for q in questions if q.difficulty == filters.difficulty]
            if filters.question_type:
                questions = [q for q in questions if q.question_type == filters.question_type]
            if filters.subcategory:
                questions = [q for q in questions if q.subcategory == filters.subcategory]
            if filters.tags:
                questions = [q for q in questions if any(tag in q.tags for tag in filters.tags)]
        
        total_count = len(questions)
        
        # Apply sorting
        if sort_by == "difficulty":
            difficulty_order = {"beginner": 1, "intermediate": 2, "advanced": 3}
            questions.sort(key=lambda q: difficulty_order.get(q.difficulty, 2))
        elif sort_by == "created_at":
            questions.sort(key=lambda q: q.created_at, reverse=True)
        
        # Apply pagination
        start_idx = (page - 1) * per_page
        end_idx = start_idx + per_page
        paginated_questions = questions[start_idx:end_idx]
        
        return paginated_questions, total_count
    
    def get_question_by_id(self, question_id: str) -> Optional[InterviewQuestion]:
        """Get specific question by ID"""
        for question in self._questions_cache:
            if question.id == question_id:
                return question
        return None
    
    def get_related_questions(self, question_id: str, limit: int = 5) -> List[InterviewQuestion]:
        """Get questions related to the given question (same field/subcategory)"""
        target_question = self.get_question_by_id(question_id)
        if not target_question:
            return []
        
        related = [
            q for q in self._questions_cache 
            if (q.id != question_id and 
                (q.cs_field == target_question.cs_field or 
                 q.subcategory == target_question.subcategory))
        ]
        
        return related[:limit]