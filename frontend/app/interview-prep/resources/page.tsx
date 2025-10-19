"use client"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { InterviewPrepNavigation } from "@/components/interview-prep-navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  BookOpen, Search, Filter, Clock, Star, TrendingUp, 
  ExternalLink, Bookmark, CheckCircle, Loader2
} from "lucide-react"
import { resourcesAPI, Resource, ResourceCollection, PersonalizedRecommendation, resourceUtils } from "@/lib/resources-api"
import Link from "next/link"

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([])
  const [collections, setCollections] = useState<ResourceCollection[]>([])
  const [recommendations, setRecommendations] = useState<PersonalizedRecommendation[]>([])
  const [filteredResources, setFilteredResources] = useState<Resource[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Filters
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all")

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [resources, searchQuery, selectedCategory, selectedType, selectedDifficulty])

  const loadData = async () => {
    try {
      setLoading(true)
      const [resourcesData, collectionsData] = await Promise.all([
        resourcesAPI.getResources({ limit: 50 }),
        resourcesAPI.getResourceCollections()
      ])
      
      setResources(resourcesData.resources)
      setRecommendations(resourcesData.personalized_recommendations)
      setCollections(collectionsData)
    } catch (err) {
      setError('Failed to load resources')
      console.error('Error loading resources:', err)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...resources]

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(resource => 
        resource.title.toLowerCase().includes(query) ||
        resource.description.toLowerCase().includes(query) ||
        resource.content.toLowerCase().includes(query) ||
        resource.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }

    // Category filter
    if (selectedCategory !== "all") {
      filtered = filtered.filter(resource => resource.category === selectedCategory)
    }

    // Type filter
    if (selectedType !== "all") {
      filtered = filtered.filter(resource => resource.resource_type === selectedType)
    }

    // Difficulty filter
    if (selectedDifficulty !== "all") {
      filtered = filtered.filter(resource => 
        resource.difficulty === selectedDifficulty || resource.difficulty === "all_levels"
      )
    }

    // Sort by relevance if we have recommendations
    if (recommendations.length > 0) {
      const recMap = Object.fromEntries(
        recommendations.map(rec => [rec.resource_id, rec.relevance_score])
      )
      filtered.sort((a, b) => (recMap[b.id] || 0) - (recMap[a.id] || 0))
    }

    setFilteredResources(filtered)
  }

  const handleResourceClick = async (resourceId: string) => {
    try {
      await resourcesAPI.trackInteraction(resourceId, 'view')
    } catch (err) {
      console.error('Failed to track resource interaction:', err)
    }
  }

  const clearFilters = () => {
    setSearchQuery("")
    setSelectedCategory("all")
    setSelectedType("all")
    setSelectedDifficulty("all")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <InterviewPrepNavigation />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mr-2" />
            <span>Loading resources...</span>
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
          <h1 className="text-3xl font-bold text-balance">Interview Resources</h1>
          <p className="mt-2 text-muted-foreground text-pretty">
            Comprehensive guides, tips, and materials to help you excel in interviews
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search resources..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="behavioral">Behavioral</SelectItem>
                    <SelectItem value="technical">Technical</SelectItem>
                    <SelectItem value="communication">Communication</SelectItem>
                    <SelectItem value="preparation">Preparation</SelectItem>
                    <SelectItem value="coding">Coding</SelectItem>
                    <SelectItem value="general">General</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="guide">Guide</SelectItem>
                    <SelectItem value="tip">Tip</SelectItem>
                    <SelectItem value="template">Template</SelectItem>
                    <SelectItem value="checklist">Checklist</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
                
                <Button variant="outline" onClick={clearFilters}>
                  Clear
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="resources" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
            <TabsTrigger value="resources">All Resources</TabsTrigger>
            <TabsTrigger value="recommended">Recommended</TabsTrigger>
            <TabsTrigger value="collections">Collections</TabsTrigger>
          </TabsList>

          {/* All Resources */}
          <TabsContent value="resources" className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {filteredResources.length} of {resources.length} resources
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredResources.map((resource) => {
                const recommendation = recommendations.find(r => r.resource_id === resource.id)
                return (
                  <Card 
                    key={resource.id}
                    className="cursor-pointer transition-all hover:shadow-md"
                    onClick={() => handleResourceClick(resource.id)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">
                            {resourceUtils.getResourceTypeIcon(resource.resource_type)}
                          </span>
                          <Badge className={resourceUtils.getCategoryColor(resource.category)}>
                            {resourceUtils.getCategoryDisplayName(resource.category)}
                          </Badge>
                        </div>
                        <Badge variant="outline" className={resourceUtils.getDifficultyColor(resource.difficulty)}>
                          {resource.difficulty.replace('_', ' ')}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg line-clamp-2">{resource.title}</CardTitle>
                      <CardDescription className="line-clamp-2">
                        {resource.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="space-y-3">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {resourceUtils.formatTime(resource.estimated_time_minutes)}
                          </div>
                          <div className="flex items-center gap-1">
                            <BookOpen className="h-4 w-4" />
                            {resourceUtils.getResourceTypeDisplayName(resource.resource_type)}
                          </div>
                        </div>

                        {recommendation && (
                          <div className="p-2 bg-blue-50 rounded-md border border-blue-200">
                            <div className="flex items-center gap-2">
                              <Star className="h-4 w-4 text-blue-600" />
                              <span className="text-sm text-blue-800 font-medium">Recommended for you</span>
                            </div>
                            <p className="text-xs text-blue-700 mt-1">{recommendation.reason}</p>
                          </div>
                        )}

                        <div className="flex flex-wrap gap-1">
                          {resource.tags.slice(0, 3).map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {resource.tags.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{resource.tags.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {filteredResources.length === 0 && (
              <Card>
                <CardContent className="text-center py-12">
                  <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No resources found</h3>
                  <p className="text-muted-foreground mb-4">
                    Try adjusting your filters or search terms
                  </p>
                  <Button onClick={clearFilters}>Clear Filters</Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Recommended Resources */}
          <TabsContent value="recommended" className="space-y-4">
            {recommendations.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {recommendations.map((rec) => (
                  <Card 
                    key={rec.resource_id}
                    className="cursor-pointer transition-all hover:shadow-md border-blue-200"
                    onClick={() => handleResourceClick(rec.resource_id)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">
                            {resourceUtils.getResourceTypeIcon(rec.resource.resource_type)}
                          </span>
                          <Badge className="bg-blue-100 text-blue-800">
                            {resourceUtils.formatRelevanceScore(rec.relevance_score)}
                          </Badge>
                        </div>
                        <Badge variant="outline" className={resourceUtils.getPriorityIndicator(rec.priority).color}>
                          {resourceUtils.getPriorityIndicator(rec.priority).text.split(' ')[0]}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg line-clamp-2">{rec.resource.title}</CardTitle>
                      <CardDescription className="line-clamp-2">
                        {rec.resource.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="space-y-3">
                        <div className="p-3 bg-blue-50 rounded-md border border-blue-200">
                          <div className="flex items-center gap-2 mb-1">
                            <TrendingUp className="h-4 w-4 text-blue-600" />
                            <span className="text-sm font-medium text-blue-800">Why this is recommended</span>
                          </div>
                          <p className="text-sm text-blue-700">{rec.reason}</p>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {resourceUtils.formatTime(rec.resource.estimated_time_minutes)}
                          </div>
                          <Badge className={resourceUtils.getCategoryColor(rec.resource.category)}>
                            {resourceUtils.getCategoryDisplayName(rec.resource.category)}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No personalized recommendations yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Complete a few practice sessions to get personalized resource recommendations
                  </p>
                  <Link href="/interview-prep/questions">
                    <Button>Start Practicing</Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Resource Collections */}
          <TabsContent value="collections" className="space-y-6">
            {collections.map((collection) => (
              <Card key={collection.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-xl">{collection.title}</CardTitle>
                      <CardDescription className="mt-1">{collection.description}</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={resourceUtils.getCategoryColor(collection.category)}>
                        {resourceUtils.getCategoryDisplayName(collection.category)}
                      </Badge>
                      <Badge variant="outline">
                        {resourceUtils.formatTime(collection.estimated_total_time)}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 md:grid-cols-2">
                    {collection.resources.map((resource) => (
                      <div 
                        key={resource.id}
                        className="flex items-center gap-3 p-3 rounded-lg border border-muted hover:bg-muted/30 cursor-pointer transition-colors"
                        onClick={() => handleResourceClick(resource.id)}
                      >
                        <span className="text-lg">
                          {resourceUtils.getResourceTypeIcon(resource.resource_type)}
                        </span>
                        <div className="flex-1">
                          <h5 className="text-sm font-medium line-clamp-1">{resource.title}</h5>
                          <p className="text-xs text-muted-foreground">
                            {resourceUtils.formatTime(resource.estimated_time_minutes)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}

            {collections.length === 0 && (
              <Card>
                <CardContent className="text-center py-12">
                  <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No collections available</h3>
                  <p className="text-muted-foreground">Collections will be available soon</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}