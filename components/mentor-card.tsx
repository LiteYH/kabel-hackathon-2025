"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import type { Mentor } from "@/lib/mock-data"
import { Star, Users, Calendar, CheckCircle2, MessageSquare, TrendingUp } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

interface MentorCardProps {
  mentor: Mentor
  isTopMatch?: boolean
}

export function MentorCard({ mentor, isTopMatch = false }: MentorCardProps) {
  const [isRequestOpen, setIsRequestOpen] = useState(false)
  const [message, setMessage] = useState("")
  const [isSubmitted, setIsSubmitted] = useState(false)

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case "high":
        return "border-success/30 bg-success/5 text-success"
      case "medium":
        return "border-warning/30 bg-warning/5 text-warning"
      case "low":
        return "border-destructive/30 bg-destructive/5 text-destructive"
      default:
        return "border-muted/30 bg-muted/5 text-muted-foreground"
    }
  }

  const handleSubmitRequest = () => {
    setIsSubmitted(true)
    setTimeout(() => {
      setIsRequestOpen(false)
      setIsSubmitted(false)
      setMessage("")
    }, 2000)
  }

  return (
    <Card className={isTopMatch ? "border-primary/40 shadow-lg" : ""}>
      <CardHeader>
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={mentor.avatar || "/placeholder.svg"} alt={mentor.name} />
            <AvatarFallback>
              {mentor.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1">
            <div className="mb-2 flex items-start justify-between">
              <div>
                <CardTitle className="text-xl">{mentor.name}</CardTitle>
                <CardDescription className="mt-1">
                  {mentor.title} at {mentor.company}
                </CardDescription>
              </div>
              {isTopMatch && (
                <Badge variant="default" className="shrink-0 bg-primary">
                  <TrendingUp className="mr-1 h-3 w-3" />
                  Top Match
                </Badge>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-warning text-warning" />
                {mentor.rating} rating
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                {mentor.menteeCount} mentees
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {mentor.yearsExperience} years exp
              </span>
              <Badge variant="outline" className={getAvailabilityColor(mentor.availability)}>
                {mentor.availability} availability
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Match Score */}
        {mentor.matchScore !== undefined && (
          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium">Match Score</span>
              <span className="text-lg font-bold text-primary">{mentor.matchScore}%</span>
            </div>
            <Progress value={mentor.matchScore} className="h-2" />
            {mentor.matchReasons && mentor.matchReasons.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {mentor.matchReasons.map((reason, i) => (
                  <Badge key={i} variant="outline" className="border-primary/30 bg-primary/5 text-primary text-xs">
                    <CheckCircle2 className="mr-1 h-3 w-3" />
                    {reason}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bio */}
        <div>
          <p className="text-sm text-muted-foreground">{mentor.bio}</p>
        </div>

        {/* Expertise */}
        <div>
          <p className="mb-2 text-sm font-medium">Expertise</p>
          <div className="flex flex-wrap gap-2">
            {mentor.expertise.map((skill) => (
              <Badge key={skill} variant="secondary">
                {skill}
              </Badge>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Dialog open={isRequestOpen} onOpenChange={setIsRequestOpen}>
            <DialogTrigger asChild>
              <Button className="flex-1 gap-2">
                <MessageSquare className="h-4 w-4" />
                Request Mentorship
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request Mentorship from {mentor.name}</DialogTitle>
                <DialogDescription>
                  Tell {mentor.name.split(" ")[0]} why you'd like them as a mentor and what you hope to learn.
                </DialogDescription>
              </DialogHeader>

              {!isSubmitted ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="message">Your Message</Label>
                    <Textarea
                      id="message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Hi! I'm interested in learning more about..."
                      className="min-h-[150px]"
                    />
                  </div>

                  <Card className="border-accent/20 bg-accent/5">
                    <CardContent className="p-4">
                      <p className="text-sm">
                        <strong>Tip:</strong> Mention specific areas you want to grow in and why this mentor's
                        experience aligns with your goals. Be genuine and specific!
                      </p>
                    </CardContent>
                  </Card>

                  <div className="flex gap-3">
                    <Button onClick={handleSubmitRequest} disabled={!message.trim()} className="flex-1">
                      Send Request
                    </Button>
                    <Button variant="outline" onClick={() => setIsRequestOpen(false)} className="bg-transparent">
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <Card className="border-success/20 bg-success/5">
                  <CardContent className="flex flex-col items-center justify-center py-8">
                    <CheckCircle2 className="mb-4 h-12 w-12 text-success" />
                    <p className="text-center font-semibold text-success">Request Sent!</p>
                    <p className="mt-2 text-center text-sm text-muted-foreground">
                      {mentor.name.split(" ")[0]} will review your request and respond soon.
                    </p>
                  </CardContent>
                </Card>
              )}
            </DialogContent>
          </Dialog>

          <Button variant="outline" className="bg-transparent">
            View Profile
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
