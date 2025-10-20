"""
Keith Profile Service - Personalized feedback based on Keith's hackathon experience
"""

from typing import Dict, List, Any
from pydantic import BaseModel

class KeithProfile(BaseModel):
    """Keith's profile extracted from myProfileinKabel.md"""
    
    # Hackathon Achievements
    hackathon_wins: List[str] = [
        "UMHackathon 2025 Champion - Quant Trading Machine with HMM",
        "DevMatch APU 2025 Winner - Scalable Blockchain Solutions with zkLogin",
        "Embedded LLM Competition Finalist - Healthcare Automation Prototype"
    ]
    
    # Technical Skills & Experience
    technical_skills: List[str] = [
        "Hidden Markov Models (HMM) for quantitative trading",
        "Blockchain development with Move language",
        "zkLogin authentication and zero-knowledge proofs",
        "Agentic workflow systems (n8n)",
        "RAG-based LLM integration",
        "Healthcare automation and secure data handling",
        "Model compression for constrained devices",
        "System architecture and integration"
    ]
    
    # Leadership & Team Management
    leadership_experience: List[str] = [
        "Team Lead & System Architect at UMHackathon 2025",
        "Team Lead & AI Workflow Designer at Embedded LLM Competition",
        "Cross-functional team coordination",
        "Integration oversight and workflow orchestration"
    ]
    
    # Quantifiable Results
    quantifiable_achievements: List[str] = [
        "Built quant trading system with HMM for Bitcoin price prediction",
        "Designed zkLogin authentication for blockchain marketplace",
        "Created healthcare automation reducing manual clinician workload",
        "Successfully deployed AI systems on constrained devices",
        "Coordinated 3 hackathon teams to victory"
    ]
    
    # Problem-Solving Patterns
    problem_solving_approach: List[str] = [
        "Breaking complex systems into manageable components",
        "Coordinating cross-functional teams based on expertise",
        "Focusing on end-to-end integration and data flow",
        "Balancing technical constraints with practical usability",
        "Orchestrating workflows rather than just writing code"
    ]
    
    # Communication Style
    communication_strengths: List[str] = [
        "Clear explanation of technical concepts",
        "Ability to connect different team members' work",
        "Focus on practical implementation over theoretical knowledge",
        "Honest about challenges and learning outcomes"
    ]

class KeithProfileService:
    """Service for providing Keith-specific feedback and analysis"""
    
    def __init__(self):
        self.profile = KeithProfile()
    
    def get_keith_context_for_question(self, question_type: str, question_text: str) -> str:
        """Get Keith-specific context for a given question"""
        
        if "challenge" in question_text.lower() or "difficult" in question_text.lower():
            return self._get_challenge_context()
        elif "team" in question_text.lower() or "collaboration" in question_text.lower():
            return self._get_teamwork_context()
        elif "technical" in question_type or "project" in question_text.lower():
            return self._get_technical_context()
        elif "learning" in question_text.lower() or "growth" in question_text.lower():
            return self._get_learning_context()
        else:
            return self._get_general_context()
    
    def _get_challenge_context(self) -> str:
        return """
        Keith has faced significant technical challenges in hackathons:
        - UMHackathon 2025: Aligning noisy financial time-series data with transaction timestamps in HMM models
        - Embedded LLM Competition: Deploying AI systems on resource-constrained healthcare devices
        - DevMatch APU 2025: Making blockchain development accessible to non-crypto users
        
        Keith's approach: Break complex problems into components, coordinate team expertise, focus on integration.
        """
    
    def _get_teamwork_context(self) -> str:
        return """
        Keith has led 3 hackathon teams to victory:
        - UMHackathon 2025: Team Lead & System Architect, coordinated math/stats, execution logic, and backtesting specialists
        - Embedded LLM Competition: Team Lead & AI Workflow Designer, managed frontend/backend/DB/LLM integration
        - DevMatch APU 2025: Reputation System Agent Designer & zkLogin Architect
        
        Keith's approach: Orchestrate team members based on expertise, ensure end-to-end integration, manage workflow connections.
        """
    
    def _get_technical_context(self) -> str:
        return """
        Keith's technical expertise includes:
        - Machine Learning: HMM models for quantitative trading, model compression
        - Blockchain: Move language, zkLogin, zero-knowledge proofs, smart contracts
        - System Integration: Agentic workflows (n8n), RAG-based LLM, secure data handling
        - Healthcare Tech: Automated appointment booking, clinician schedule generation
        
        Keith's approach: Focus on practical implementation, balance technical constraints with usability, ensure data flows end-to-end.
        """
    
    def _get_learning_context(self) -> str:
        return """
        Keith's learning philosophy from hackathons:
        - "The things we learn throughout hackathon are valuable" - applies theoretical knowledge to real problems
        - Gains deeper understanding through practical application (e.g., ML theory → HMM implementation)
        - Learns new technologies quickly under time pressure (blockchain, healthcare automation)
        - Focuses on making connections between different technical domains
        
        Keith's approach: Learn by doing, apply theory to practice, connect different areas of expertise.
        """
    
    def _get_general_context(self) -> str:
        return """
        Keith is a hackathon-heavy CS student with:
        - 3 hackathon victories including 2 wins and 1 finalist position
        - Strong technical skills in ML, blockchain, and system integration
        - Proven leadership experience coordinating cross-functional teams
        - Focus on practical implementation and end-to-end integration
        - Experience with time-series analysis, authentication systems, and healthcare automation
        
        Keith's approach: Orchestrate complex systems, coordinate team expertise, focus on practical solutions.
        """
    
    def get_keith_examples_for_star(self, situation_type: str) -> Dict[str, str]:
        """Get Keith-specific STAR examples for different situations"""
        
        examples = {
            "challenge": {
                "situation": "UMHackathon 2025 - Quant Trading Machine challenge with noisy financial data",
                "task": "Design HMM-based trading system that could predict Bitcoin movements in real-time",
                "action": "Coordinated team, broke system into Analysis/Action/Backtesting components, managed integration",
                "result": "Won the hackathon with working trading machine that generated realistic trade signals"
            },
            "teamwork": {
                "situation": "Embedded LLM Competition - Healthcare automation with frontend/backend integration issues",
                "task": "Build healthcare system for constrained devices with automated appointment booking",
                "action": "Led team, set up n8n workflow, debugged frontend↔backend↔DB↔LLM connections",
                "result": "Reached finals with working end-to-end system that reduced manual clinician workload"
            },
            "technical": {
                "situation": "DevMatch APU 2025 - Blockchain marketplace with complex authentication requirements",
                "task": "Build on-chain marketplace with zkLogin in 7 days for non-crypto users",
                "action": "Designed zero-trust slush wallet + zkLogin flow, architected secure authentication",
                "result": "Won hackathon with Web2-like UX but blockchain security guarantees"
            }
        }
        
        return examples.get(situation_type, examples["challenge"])
    
    def get_keith_improvement_suggestions(self, weak_area: str) -> List[str]:
        """Get Keith-specific improvement suggestions based on his profile"""
        
        suggestions = {
            "technical_depth": [
                "Reference your HMM trading system experience when discussing quantitative analysis",
                "Mention your blockchain zkLogin work when talking about security and authentication",
                "Discuss your healthcare automation prototype when addressing system integration challenges"
            ],
            "leadership": [
                "Highlight your 3 hackathon team leadership experiences",
                "Explain how you coordinated cross-functional teams based on expertise",
                "Describe your approach to orchestrating complex system integration"
            ],
            "problem_solving": [
                "Use your approach of breaking complex systems into manageable components",
                "Reference your experience balancing technical constraints with practical usability",
                "Discuss your focus on end-to-end integration and data flow"
            ],
            "communication": [
                "Practice explaining technical concepts clearly (like you did with HMM models)",
                "Focus on practical implementation over theoretical knowledge",
                "Be honest about challenges and learning outcomes (as you mentioned about hackathons)"
            ]
        }
        
        return suggestions.get(weak_area, [
            "Draw from your hackathon experiences to provide concrete examples",
            "Use your technical skills (HMM, blockchain, system integration) to strengthen answers",
            "Reference your leadership experience coordinating teams across different domains"
        ])
    
    def get_profile_summary(self) -> str:
        """Get a concise summary of Keith's profile for AI context"""
        return f"""
        Keith is a hackathon-heavy CS student with 3 victories:
        1. UMHackathon 2025 Champion: Quant Trading Machine with HMM for Bitcoin prediction
        2. DevMatch APU 2025 Winner: Blockchain marketplace with zkLogin authentication  
        3. Embedded LLM Competition Finalist: Healthcare automation on constrained devices
        
        Technical Skills: HMM models, blockchain development, agentic workflows, system integration
        Leadership: Team lead for all 3 hackathons, cross-functional coordination, workflow orchestration
        Approach: Break complex problems into components, coordinate team expertise, focus on practical implementation
        """

