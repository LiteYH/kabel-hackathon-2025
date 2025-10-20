export interface Skill {
  name: string
  level: number // 1-5
  yearsExp: number
}

export interface Experience {
  title: string
  company: string
  duration: string
  description: string
}

export interface User {
  id: string
  name: string
  email: string
  profilePic: string
  bio: string
  skills: Skill[]
  experience: Experience[]
  targetRoles: string[]
}

export interface MissingSkill {
  skillName: string
  requiredLevel: number
  currentLevel: number
  estimatedHours: number
  resources: string[]
}

export interface AlternativeRole {
  jobId: string
  title: string
  company: string
  reason: string
  matchPercent: number
}

export interface JobRecommendation {
  jobId: string
  title: string
  company: string
  location: string
  matchPercentage: number
  matchingSkills: string[]
  missingSkills: MissingSkill[]
  alternativeRoles: AlternativeRole[]
  description: string
  salary: string
}

export interface MockInterviewQuestion {
  q: string
  userAnswer?: string
  feedback?: string
  score?: number // 1-5
}

export interface MockInterview {
  sessionId: string
  jobId: string
  jobTitle: string
  date: string
  duration: number
  questions: MockInterviewQuestion[]
  overallScore?: number
  strengthsIdentified?: string[]
  areasToImprove?: string[]
}

export interface Pitch {
  pitchId: string
  videoUrl: string
  transcript: string
  createdAt: string
  strengthsIdentified: string[]
  confidenceScore: number
  suggestedImprovements: string[]
  portfolioItems: PortfolioItem[]
}

export interface PortfolioItem {
  title: string
  url: string
  description: string
  alignedRoles: string[]
}

export interface Mentor {
  id: string
  name: string
  title: string
  company: string
  avatar: string
  bio: string
  expertise: string[]
  yearsExperience: number
  menteeCount: number
  rating: number
  availability: "high" | "medium" | "low"
  matchScore?: number
  matchReasons?: string[]
}

export const mockUser: User = {
  id: "1",
  name: "Jane Doe",
  email: "jane.doe@example.com",
  profilePic: "/placeholder.svg?height=100&width=100",
  bio: "Full-stack developer with 3 years of experience in React and Node.js",
  skills: [
    { name: "React", level: 4, yearsExp: 3 },
    { name: "TypeScript", level: 4, yearsExp: 2 },
    { name: "Node.js", level: 3, yearsExp: 2 },
    { name: "Python", level: 2, yearsExp: 1 },
    { name: "SQL", level: 3, yearsExp: 2 },
    { name: "AWS", level: 2, yearsExp: 1 },
  ],
  experience: [
    {
      title: "Frontend Developer",
      company: "Tech Startup Inc",
      duration: "2022 - Present",
      description: "Building responsive web applications with React and TypeScript",
    },
    {
      title: "Junior Developer",
      company: "Digital Agency",
      duration: "2021 - 2022",
      description: "Developed client websites and maintained existing codebases",
    },
  ],
  targetRoles: ["senior-frontend", "fullstack-engineer"],
}

export const mockRecommendations: JobRecommendation[] = [
  {
    jobId: "1",
    title: "Senior Frontend Engineer",
    company: "TechCorp",
    location: "Kuala Lumpur, Malaysia (Remote)",
    matchPercentage: 92,
    matchingSkills: ["React", "TypeScript", "Node.js", "SQL"],
    missingSkills: [
      {
        skillName: "GraphQL",
        requiredLevel: 3,
        currentLevel: 0,
        estimatedHours: 40,
        resources: ["GraphQL Tutorial", "Apollo Client Docs"],
      },
      {
        skillName: "Testing (Jest/Cypress)",
        requiredLevel: 4,
        currentLevel: 2,
        estimatedHours: 30,
        resources: ["Testing JavaScript Course", "Cypress Best Practices"],
      },
    ],
    alternativeRoles: [
      {
        jobId: "2",
        title: "Frontend Developer",
        company: "StartupXYZ",
        reason: "Requires less experience with testing frameworks",
        matchPercent: 87,
      },
      {
        jobId: "3",
        title: "Full Stack Engineer",
        company: "MegaCorp",
        reason: "Requires stronger backend skills (Python, Docker)",
        matchPercent: 85,
      },
    ],
    description: "We're looking for a Senior Frontend Engineer to join our team...",
    salary: "$140k - $180k",
  },
  {
    jobId: "4",
    title: "Full Stack Developer",
    company: "InnovateLabs",
    location: "Johor Bahru, Malaysia (Hybrid)",
    matchPercentage: 85,
    matchingSkills: ["React", "TypeScript", "Node.js"],
    missingSkills: [
      {
        skillName: "Docker",
        requiredLevel: 3,
        currentLevel: 1,
        estimatedHours: 25,
        resources: ["Docker Mastery Course", "Docker Documentation"],
      },
      {
        skillName: "MongoDB",
        requiredLevel: 3,
        currentLevel: 0,
        estimatedHours: 35,
        resources: ["MongoDB University", "NoSQL Databases Guide"],
      },
    ],
    alternativeRoles: [
      {
        jobId: "5",
        title: "Backend Engineer",
        company: "DataFlow",
        reason: "Focuses more on backend technologies",
        matchPercent: 78,
      },
    ],
    description: "Join our team to build scalable full-stack applications...",
    salary: "$120k - $160k",
  },
  {
    jobId: "6",
    title: "React Developer",
    company: "WebSolutions",
    location: "Kelantan, Malaysia (Remote)",
    matchPercentage: 94,
    matchingSkills: ["React", "TypeScript", "SQL"],
    missingSkills: [
      {
        skillName: "Next.js",
        requiredLevel: 4,
        currentLevel: 2,
        estimatedHours: 20,
        resources: ["Next.js Documentation", "Next.js Mastery Course"],
      },
    ],
    alternativeRoles: [],
    description: "We need a React expert to build our next-generation platform...",
    salary: "$130k - $170k",
  },
]

export const mockInterviews: MockInterview[] = [
  {
    sessionId: "1",
    jobId: "1",
    jobTitle: "Senior Frontend Engineer",
    date: "2025-01-15",
    duration: 45,
    questions: [
      {
        q: "Tell me about a challenging project you worked on recently.",
        userAnswer: "I worked on a complex dashboard with real-time data...",
        feedback: "Good structure, but could add more specific metrics",
        score: 4,
      },
      {
        q: "How do you handle state management in large React applications?",
        userAnswer: "I typically use Context API for simple cases...",
        feedback: "Excellent answer with clear examples",
        score: 5,
      },
    ],
    overallScore: 4.5,
    strengthsIdentified: ["Technical knowledge", "Clear communication"],
    areasToImprove: ["Add more quantifiable results", "Practice STAR method"],
  },
]

export const mockPitches: Pitch[] = [
  {
    pitchId: "1",
    videoUrl: "/placeholder.svg?height=400&width=600",
    transcript: "Hi, I'm Jane, a passionate frontend developer with 3 years of experience...",
    createdAt: "2025-01-10",
    strengthsIdentified: ["Confidence", "Clear articulation", "Passion"],
    confidenceScore: 78,
    suggestedImprovements: [
      "Add specific project examples with measurable results",
      "Mention team collaboration experience",
      "Include your unique value proposition",
    ],
    portfolioItems: [
      {
        title: "E-commerce Dashboard",
        url: "https://github.com/janedoe/dashboard",
        description: "Built a real-time analytics dashboard for e-commerce platform",
        alignedRoles: ["Frontend Engineer", "Full Stack Developer"],
      },
    ],
  },
]

export const mockMentors: Mentor[] = [
  {
    id: "1",
    name: "Sarah Chen",
    title: "Senior Frontend Engineer",
    company: "Google",
    avatar: "/placeholder.svg?height=100&width=100",
    bio: "Passionate about helping junior developers transition into senior roles. Specialized in React, TypeScript, and system design.",
    expertise: ["React", "TypeScript", "System Design", "Career Growth", "Technical Interviews"],
    yearsExperience: 8,
    menteeCount: 12,
    rating: 4.9,
    availability: "medium",
  },
  {
    id: "2",
    name: "Marcus Johnson",
    title: "Full Stack Tech Lead",
    company: "Microsoft",
    avatar: "/placeholder.svg?height=100&width=100",
    bio: "Former bootcamp graduate turned tech lead. I love helping career changers navigate their journey into tech.",
    expertise: ["Full Stack", "Node.js", "Leadership", "Career Transition", "Mentorship"],
    yearsExperience: 10,
    menteeCount: 18,
    rating: 4.8,
    availability: "low",
  },
  {
    id: "3",
    name: "Emily Rodriguez",
    title: "Staff Engineer",
    company: "Stripe",
    avatar: "/placeholder.svg?height=100&width=100",
    bio: "Helping developers level up their technical skills and navigate complex career decisions. Expert in backend systems and distributed architecture.",
    expertise: ["Backend", "Python", "Distributed Systems", "Technical Leadership", "Interview Prep"],
    yearsExperience: 12,
    menteeCount: 15,
    rating: 5.0,
    availability: "high",
  },
  {
    id: "4",
    name: "David Kim",
    title: "Engineering Manager",
    company: "Amazon",
    avatar: "/placeholder.svg?height=100&width=100",
    bio: "Transitioned from IC to management. Happy to help with technical growth, leadership skills, and career planning.",
    expertise: ["AWS", "Team Leadership", "Career Planning", "System Design", "Behavioral Interviews"],
    yearsExperience: 15,
    menteeCount: 20,
    rating: 4.7,
    availability: "medium",
  },
  {
    id: "5",
    name: "Priya Patel",
    title: "Senior Software Engineer",
    company: "Meta",
    avatar: "/placeholder.svg?height=100&width=100",
    bio: "Specializing in frontend performance and accessibility. Passionate about creating inclusive tech environments.",
    expertise: ["React", "Performance", "Accessibility", "Frontend Architecture", "Diversity in Tech"],
    yearsExperience: 7,
    menteeCount: 10,
    rating: 4.9,
    availability: "high",
  },
  {
    id: "6",
    name: "Alex Thompson",
    title: "Principal Engineer",
    company: "Netflix",
    avatar: "/placeholder.svg?height=100&width=100",
    bio: "20+ years in tech. I mentor on advanced topics like scalability, architecture decisions, and senior+ career growth.",
    expertise: ["Architecture", "Scalability", "Technical Strategy", "Senior Career Growth", "Mentorship"],
    yearsExperience: 22,
    menteeCount: 25,
    rating: 4.8,
    availability: "low",
  },
]
