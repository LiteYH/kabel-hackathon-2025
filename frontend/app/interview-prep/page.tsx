"use client"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { InterviewPrepNavigation } from "@/components/interview-prep-navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Briefcase, Play, Clock, TrendingUp, Award, BookOpen, Heart, Target, Zap, ArrowRight, ExternalLink } from "lucide-react"
import { historyAPI, SessionHistory, UserProgress, historyUtils } from "@/lib/history-api"
import { resourcesAPI, Resource, PersonalizedRecommendation, resourceUtils } from "@/lib/resources-api"
import Link from "next/link"

export default function InterviewPrepPage() {
  const [recentSessions, setRecentSessions] = useState<SessionHistory[]>([])
  const [userProgress, setUserProgress] = useState<UserProgress | null>(null)
  const [featuredResources, setFeaturedResources] = useState<Resource[]>([])
  const [recommendations, setRecommendations] = useState<PersonalizedRecommendation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [sessionsData, progressData, resourcesData] = await Promise.all([
        historyAPI.getRecentSessions(5),
        historyAPI.getUserProgress(),
        resourcesAPI.getFeaturedResources()
      ])
      
      setRecentSessions(sessionsData)
      setUserProgress(progressData)
      setFeaturedResources(resourcesData.resources)
      setRecommendations(resourcesData.personalized_recommendations)
    } catch (err) {
      setError('Failed to load practice data')
      console.error('Error loading data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleResourceClick = async (resourceId: string) => {
    try {
      await resourcesAPI.trackInteraction(resourceId, 'view')
    } catch (err) {
      console.error('Failed to track resource interaction:', err)
    }
  }

  const avgScore = recentSessions.length > 0 
    ? recentSessions.reduce((acc, session) => acc + session.final_score, 0) / recentSessions.length 
    : 0

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <InterviewPrepNavigation />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-12">
            <div className="animate-pulse text-center">
              <div className="h-8 w-48 bg-muted rounded mb-4 mx-auto"></div>
              <div className="h-4 w-64 bg-muted rounded mx-auto"></div>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <InterviewPrepNavigation />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-balance">Interview Prep Hub</h1>
          <p className="mt-2 text-muted-foreground text-pretty">
            Build confidence with AI-powered mock interviews, anxiety coaching, and personalized feedback.
          </p>
        </div>

        {/* Stats Overview */}
        <div className="mb-8 grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sessions Completed</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userProgress?.total_sessions || 0}</div>
              <p className="text-xs text-muted-foreground">Total practice sessions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgScore.toFixed(1)}/5</div>
              <p className="text-xs text-success">Recent performance</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Practice Time</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round((userProgress?.total_practice_time_hours || 0) * 60)} min</div>
              <p className="text-xs text-muted-foreground">Total practice time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userProgress?.current_streak_days || 0} days</div>
              <p className="text-xs text-success">Keep it up!</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <Play className="mb-2 h-8 w-8 text-primary" />
              <CardTitle>Start New Mock Interview</CardTitle>
              <CardDescription>
                Practice with AI-powered adaptive questions tailored to your target roles
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/interview-prep/new">
                <Button className="w-full">Start Interview</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <BookOpen className="mb-2 h-8 w-8 text-blue-600" />
              <CardTitle>Practice Answers</CardTitle>
              <CardDescription>
                Practice individual questions with AI feedback and timer
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/interview-prep/questions">
                <Button className="w-full" variant="outline">
                  Browse Questions
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-accent/20 bg-accent/5">
            <CardHeader>
              <Heart className="mb-2 h-8 w-8 text-accent" />
              <CardTitle>Anxiety Coaching</CardTitle>
              <CardDescription>Learn techniques to manage interview anxiety and build confidence</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/interview-prep/anxiety-coaching">
                <Button className="w-full bg-transparent" variant="outline">
                  Start Coaching
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Recent Practice Sessions */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">Recent Practice Sessions</h2>
            {recentSessions.length > 0 && (
              <Link href="/interview-prep/history">
                <Button variant="outline" size="sm">View All</Button>
              </Link>
            )}
          </div>
          
          {recentSessions.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Zap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Practice Sessions Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start your first practice session to see your progress here!
                </p>
                <Link href="/interview-prep/questions">
                  <Button>Start Practicing</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {recentSessions.map((session) => (
                <Link 
                  key={session.session_id} 
                  href={`/interview-prep/session/${session.session_id}`}
                  className="block transition-all hover:scale-[1.01]"
                >
                  <Card className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg line-clamp-2">
                            {session.question_prompt}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {historyUtils.getCategoryDisplayName(session.question_category)}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {session.difficulty}
                            </Badge>
                            <span className="text-xs">
                              {historyUtils.formatRelativeTime(session.started_at)} • {session.duration_minutes} min
                            </span>
                          </CardDescription>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Badge 
                            variant="secondary" 
                            className={`shrink-0 ${historyUtils.getScoreColor(session.final_score)}`}
                          >
                            <Award className="mr-1 h-3 w-3" />
                            {session.final_score}/5
                          </Badge>
                          {session.improvement !== 0 && (
                            <div className={`text-xs ${historyUtils.getImprovementIndicator(session.improvement).color}`}>
                              {historyUtils.getImprovementIndicator(session.improvement).icon} {historyUtils.getImprovementIndicator(session.improvement).text}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Performance</span>
                        <span className="font-medium">{Math.round((session.final_score / 10) * 100)}%</span>
                      </div>
                      <Progress value={(session.final_score / 10) * 100} className="h-2" />
                    </div>

                    <div className="grid gap-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Attempts:</span>
                        <span>{session.attempts_count}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Best Score:</span>
                        <span className={historyUtils.getScoreColor(session.best_score)}>
                          {session.best_score}/5
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Status:</span>
                        <Badge variant={session.status === 'completed' ? 'default' : 'secondary'} className="text-xs">
                          {session.status}
                        </Badge>
                      </div>
                    </div>

                    {session.key_improvements.length > 0 && (
                      <div>
                        <p className="mb-2 text-sm font-medium">Key Improvements</p>
                        <div className="flex flex-wrap gap-1">
                          {session.key_improvements.slice(0, 3).map((improvement, index) => (
                            <Badge
                              key={index}
                              variant="outline"
                              className="border-blue-200 bg-blue-50 text-blue-700 text-xs"
                            >
                              {improvement}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Link href={`/interview-prep/answer-practice?questionId=${session.question_id}`}>
                        <Button variant="outline" className="flex-1">
                          Practice Again
                        </Button>
                      </Link>
                      <Badge variant="outline" className="flex-1 justify-center py-2">
                        Click card to view details
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Practice Resources */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Featured Resources */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    <CardTitle>
                      {recommendations.length > 0 ? 'Personalized Resources' : 'Featured Resources'}
                    </CardTitle>
                  </div>
                  <Link href="/interview-prep/resources">
                    <Button variant="outline" size="sm" className="gap-2">
                      View All <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
                <CardDescription>
                  {recommendations.length > 0 
                    ? 'Resources tailored to your progress and improvement areas'
                    : 'Essential guides and tips to ace your interviews'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  {featuredResources.slice(0, 4).map((resource) => {
                    const recommendation = recommendations.find(r => r.resource_id === resource.id);
                    return (
                      <Card 
                        key={resource.id} 
                        className="cursor-pointer transition-all hover:shadow-md border-muted"
                        onClick={() => handleResourceClick(resource.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="text-2xl">
                              {resourceUtils.getResourceTypeIcon(resource.resource_type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge 
                                  variant="secondary" 
                                  className={`text-xs ${resourceUtils.getCategoryColor(resource.category)}`}
                                >
                                  {resourceUtils.getCategoryDisplayName(resource.category)}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  {resourceUtils.formatTime(resource.estimated_time_minutes)}
                                </span>
                              </div>
                              <h4 className="font-semibold text-sm mb-1 line-clamp-2">
                                {resource.title}
                              </h4>
                              <p className="text-xs text-muted-foreground line-clamp-2">
                                {resourceUtils.getContentPreview(resource.content)}
                              </p>
                              {recommendation && (
                                <div className="mt-2 flex items-center gap-1">
                                  <div className={`text-xs ${resourceUtils.getPriorityIndicator(recommendation.priority).color}`}>
                                    💡 {recommendation.reason}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
                
                {featuredResources.length === 0 && (
                  <div className="text-center py-8">
                    <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Loading resources...</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Tips */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Quick Tips
                </CardTitle>
                <CardDescription>
                  5-minute reads for busy schedules
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {featuredResources
                  .filter(r => r.estimated_time_minutes <= 5)
                  .slice(0, 3)
                  .map((resource) => (
                    <div 
                      key={resource.id}
                      className="p-3 rounded-lg border border-muted hover:bg-muted/30 cursor-pointer transition-colors"
                      onClick={() => handleResourceClick(resource.id)}
                    >
                      <div className="flex items-start gap-2">
                        <span className="text-lg">
                          {resourceUtils.getResourceTypeIcon(resource.resource_type)}
                        </span>
                        <div className="flex-1">
                          <h5 className="text-sm font-medium line-clamp-2">
                            {resource.title}
                          </h5>
                          <p className="text-xs text-muted-foreground mt-1">
                            {resource.estimated_time_minutes} min read
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                
                {featuredResources.filter(r => r.estimated_time_minutes <= 5).length === 0 && (
                  <div className="text-center py-4">
                    <p className="text-xs text-muted-foreground">No quick tips available</p>
                  </div>
                )}
                
                <Link href="/interview-prep/resources?resource_type=tip">
                  <Button variant="outline" size="sm" className="w-full mt-3">
                    More Tips
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
