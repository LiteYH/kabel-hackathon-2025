"use client"

import { useState, useMemo } from "react"
import { Navigation } from "@/components/navigation"
import { MentorCard } from "@/components/mentor-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { mockMentors, mockUser, type Mentor } from "@/lib/mock-data"
import { Users, Search, TrendingUp, Star } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const calculateMatchScore = (mentor: Mentor, userSkills: string[]): { score: number; reasons: string[] } => {
  const reasons: string[] = []
  let score = 50 // Base score

  // Check skill overlap
  const matchingSkills = mentor.expertise.filter((skill) =>
    userSkills.some((userSkill) => skill.toLowerCase().includes(userSkill.toLowerCase())),
  )

  if (matchingSkills.length > 0) {
    score += matchingSkills.length * 10
    reasons.push(`Expertise in ${matchingSkills.slice(0, 2).join(", ")}`)
  }

  // Availability bonus
  if (mentor.availability === "high") {
    score += 10
    reasons.push("High availability")
  }

  // Rating bonus
  if (mentor.rating >= 4.8) {
    score += 5
    reasons.push("Highly rated mentor")
  }

  // Experience level match
  if (mentor.yearsExperience >= 8 && mentor.yearsExperience <= 15) {
    score += 5
    reasons.push("Ideal experience level for your stage")
  }

  return { score: Math.min(100, score), reasons }
}

export default function MentorsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [expertiseFilter, setExpertiseFilter] = useState<string>("all")
  const [availabilityFilter, setAvailabilityFilter] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("match")

  const userSkills = mockUser.skills.map((s) => s.name)

  // Calculate match scores
  const mentorsWithScores = useMemo(() => {
    return mockMentors.map((mentor) => {
      const { score, reasons } = calculateMatchScore(mentor, userSkills)
      return { ...mentor, matchScore: score, matchReasons: reasons }
    })
  }, [userSkills])

  // Filter and sort mentors
  const filteredMentors = useMemo(() => {
    let filtered = mentorsWithScores

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (mentor) =>
          mentor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          mentor.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          mentor.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
          mentor.expertise.some((skill) => skill.toLowerCase().includes(searchQuery.toLowerCase())),
      )
    }

    // Expertise filter
    if (expertiseFilter !== "all") {
      filtered = filtered.filter((mentor) =>
        mentor.expertise.some((skill) => skill.toLowerCase().includes(expertiseFilter.toLowerCase())),
      )
    }

    // Availability filter
    if (availabilityFilter !== "all") {
      filtered = filtered.filter((mentor) => mentor.availability === availabilityFilter)
    }

    // Sort
    if (sortBy === "match") {
      filtered.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0))
    } else if (sortBy === "rating") {
      filtered.sort((a, b) => b.rating - a.rating)
    } else if (sortBy === "experience") {
      filtered.sort((a, b) => b.yearsExperience - a.yearsExperience)
    }

    return filtered
  }, [mentorsWithScores, searchQuery, expertiseFilter, availabilityFilter, sortBy])

  const topMatch = filteredMentors[0]
  const allExpertise = Array.from(new Set(mockMentors.flatMap((m) => m.expertise)))

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-balance">Find Your Mentor</h1>
          <p className="mt-2 text-muted-foreground text-pretty">
            Connect with experienced professionals who can guide your career journey.
          </p>
        </div>

        {/* Stats */}
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available Mentors</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockMentors.length}</div>
              <p className="text-xs text-muted-foreground">Across various specialties</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Top Match</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{topMatch?.matchScore}%</div>
              <p className="text-xs text-muted-foreground">{topMatch?.name}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Rating</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(mockMentors.reduce((acc, m) => acc + m.rating, 0) / mockMentors.length).toFixed(1)}
              </div>
              <p className="text-xs text-muted-foreground">Highly experienced mentors</p>
            </CardContent>
          </Card>
        </div>

        {/* Top Match Highlight */}
        {topMatch && (
          <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Your Top Match
              </CardTitle>
              <CardDescription>Based on your skills and career goals</CardDescription>
            </CardHeader>
            <CardContent>
              <MentorCard mentor={topMatch} isTopMatch />
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="grid gap-4 md:grid-cols-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search mentors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <Select value={expertiseFilter} onValueChange={setExpertiseFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Expertise" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Expertise</SelectItem>
                  {allExpertise.slice(0, 10).map((skill) => (
                    <SelectItem key={skill} value={skill}>
                      {skill}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Availability" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Availability</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="match">Best Match</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                  <SelectItem value="experience">Most Experience</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Mentors Grid */}
        <div className="space-y-6">
          {filteredMentors.map((mentor) => (
            <MentorCard key={mentor.id} mentor={mentor} />
          ))}

          {filteredMentors.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Users className="mb-4 h-12 w-12 text-muted-foreground" />
                <p className="text-center text-muted-foreground">
                  No mentors found matching your criteria. Try adjusting your filters.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
