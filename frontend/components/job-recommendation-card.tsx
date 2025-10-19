"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import type { JobRecommendation } from "@/lib/mock-data"
import { addToSelection } from "@/lib/selection"
import {
  CheckCircle2,
  XCircle,
  BookOpen,
  Clock,
  TrendingUp,
  MapPin,
  DollarSign,
  ExternalLink,
  Lightbulb,
} from "lucide-react"

interface JobRecommendationCardProps {
  job: JobRecommendation
}

export function JobRecommendationCard({ job }: JobRecommendationCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [saved, setSaved] = useState(false)

  const getMatchColor = (percentage: number) => {
    if (percentage >= 90) return "text-success"
    if (percentage >= 80) return "text-primary"
    return "text-warning"
  }

  const getMatchBadgeVariant = (percentage: number) => {
    if (percentage >= 90) return "default"
    if (percentage >= 80) return "secondary"
    return "outline"
  }

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex-1">
            <div className="mb-2 flex items-center gap-2">
              <Badge variant={getMatchBadgeVariant(job.matchPercentage)} className="bg-success/10 text-success">
                {job.matchPercentage}% Match
              </Badge>
              {job.matchPercentage >= 90 && (
                <Badge variant="outline" className="border-primary text-primary">
                  <TrendingUp className="mr-1 h-3 w-3" />
                  Top Match
                </Badge>
              )}
            </div>
            <CardTitle className="text-2xl">{job.title}</CardTitle>
            <CardDescription className="mt-1 flex flex-wrap items-center gap-3 text-base">
              <span className="font-medium">{job.company}</span>
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {job.location}
              </span>
              <span className="flex items-center gap-1">
                <DollarSign className="h-4 w-4" />
                {job.salary}
              </span>
            </CardDescription>
          </div>
          <div className="flex flex-col gap-2">
            <Button className="shrink-0">Apply Now</Button>
            <Button
              variant={saved ? "secondary" : "outline"}
              size="sm"
              onClick={() => {
                addToSelection({
                  id: job.jobId?.toString() ?? job.title,
                  title: job.title,
                  company: job.company,
                  location: job.location,
                  salary: job.salary,
                  matchPercentage: job.matchPercentage,
                  description: job.description,
                })
                setSaved(true)
                setTimeout(() => setSaved(false), 2500)
              }}
            >
              {saved ? "Added to Selection" : "Activate Reflection Mode"}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Match Score Visualization */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium">Overall Match Score</span>
            <span className={`text-lg font-bold ${getMatchColor(job.matchPercentage)}`}>{job.matchPercentage}%</span>
          </div>
          <Progress value={job.matchPercentage} className="h-3" />
          <p className="mt-2 text-sm text-muted-foreground">
            {job.matchPercentage >= 90
              ? "Excellent match! You have most of the required skills."
              : job.matchPercentage >= 80
                ? "Good match! A few skills to develop for an even better fit."
                : "Potential match. Consider this as a growth opportunity."}
          </p>
        </div>

        {/* Matching Skills */}
        <div>
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <CheckCircle2 className="h-5 w-5 text-success" />
            Your Matching Skills ({job.matchingSkills.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {job.matchingSkills.map((skill) => (
              <Badge key={skill} variant="outline" className="border-success/30 bg-success/5 text-success">
                <CheckCircle2 className="mr-1 h-3 w-3" />
                {skill}
              </Badge>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            These skills from your profile align perfectly with the job requirements.
          </p>
        </div>

        {/* Missing Skills */}
        {job.missingSkills.length > 0 && (
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <XCircle className="h-5 w-5 text-warning" />
              Skills to Develop ({job.missingSkills.length})
            </h3>
            <div className="space-y-3">
              {job.missingSkills.map((skill) => (
                <Card key={skill.skillName} className="border-warning/20 bg-warning/5">
                  <CardContent className="p-4">
                    <div className="mb-2 flex items-start justify-between">
                      <div>
                        <p className="font-medium">{skill.skillName}</p>
                        <p className="text-sm text-muted-foreground">
                          Required: Level {skill.requiredLevel} • Current: Level {skill.currentLevel}
                        </p>
                      </div>
                      <Badge variant="outline" className="shrink-0">
                        <Clock className="mr-1 h-3 w-3" />~{skill.estimatedHours}h
                      </Badge>
                    </div>
                    <div className="mb-2">
                      <Progress value={(skill.currentLevel / skill.requiredLevel) * 100} className="h-2" />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {skill.resources.map((resource) => (
                        <Button key={resource} variant="outline" size="sm" className="h-7 gap-1 text-xs bg-transparent">
                          <BookOpen className="h-3 w-3" />
                          {resource}
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Don't let this discourage you! These skills can be learned, and we've provided resources to help you get
              started.
            </p>
          </div>
        )}

        {/* Alternative Roles */}
        {job.alternativeRoles.length > 0 && (
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Lightbulb className="h-5 w-5 text-accent" />
              Alternative Roles to Consider ({job.alternativeRoles.length})
            </h3>
            <div className="space-y-2">
              {job.alternativeRoles.map((alt) => (
                <Card key={alt.jobId} className="border-accent/20 bg-accent/5">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="font-medium">{alt.title}</p>
                        <p className="text-sm text-muted-foreground">{alt.company}</p>
                        <p className="mt-1 text-sm text-accent">{alt.reason}</p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <Badge variant="secondary">{alt.matchPercent}% Match</Badge>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              These roles might be a better fit based on your current skill set or offer different growth opportunities.
            </p>
          </div>
        )}

        {/* Job Description (Expandable) */}
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="description" className="border-none">
            <AccordionTrigger className="hover:no-underline">
              <span className="text-sm font-semibold">Full Job Description</span>
            </AccordionTrigger>
            <AccordionContent>
              <p className="text-sm text-muted-foreground">{job.description}</p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Why This Match Section */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <h4 className="mb-2 flex items-center gap-2 font-semibold">
              <TrendingUp className="h-4 w-4 text-primary" />
              Why This is a {job.matchPercentage}% Match
            </h4>
            <p className="text-sm text-muted-foreground">
              {job.matchPercentage >= 90
                ? `You possess ${job.matchingSkills.length} out of the key skills required for this role. With minimal upskilling in ${job.missingSkills.length} area${job.missingSkills.length !== 1 ? "s" : ""}, you'd be an excellent candidate.`
                : job.matchPercentage >= 80
                  ? `You have strong alignment with ${job.matchingSkills.length} required skills. Developing ${job.missingSkills.length} additional skill${job.missingSkills.length !== 1 ? "s" : ""} would make you highly competitive for this position.`
                  : `This role offers growth potential. While you match ${job.matchingSkills.length} skills, gaining experience in ${job.missingSkills.length} area${job.missingSkills.length !== 1 ? "s" : ""} would significantly improve your candidacy.`}
            </p>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  )
}
