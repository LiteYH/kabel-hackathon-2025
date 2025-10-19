"use client"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { InterviewQuestion, QuestionCategory, CSField, DifficultyLevel, QuestionType, questionBankAPI } from "@/lib/question-bank-api"
import { BookOpen, Clock, Filter, Search, Target, Zap } from "lucide-react"
import Link from "next/link"

export default function QuestionBankPage() {
  const [categories, setCategories] = useState<QuestionCategory[]>([])
  const [questions, setQuestions] = useState<InterviewQuestion[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<CSField | "all">("all")
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | "all">("all")
  const [selectedType, setSelectedType] = useState<QuestionType | "all">("all")

  useEffect(() => {
    loadInitialData()
  }, [])

  useEffect(() => {
    if (categories.length > 0) {
      loadQuestions()
    }
  }, [selectedCategory, selectedDifficulty, selectedType, categories])

  const loadInitialData = async () => {
    try {
      const categoriesData = await questionBankAPI.getCategories()
      setCategories(categoriesData)
    } catch (error) {
      console.error("Failed to load categories:", error)
    }
  }

  const loadQuestions = async () => {
    setLoading(true)
    try {
      const params: any = {}
      
      if (selectedCategory !== "all") {
        params.cs_field = selectedCategory
      }
      if (selectedDifficulty !== "all") {
        params.difficulty = selectedDifficulty
      }
      if (selectedType !== "all") {
        params.question_type = selectedType
      }

      const response = await questionBankAPI.getQuestions(params)
      setQuestions(response.questions)
    } catch (error) {
      console.error("Failed to load questions:", error)
    } finally {
      setLoading(false)
    }
  }

  const getDifficultyColor = (difficulty: DifficultyLevel) => {
    switch (difficulty) {
      case DifficultyLevel.BEGINNER: return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case DifficultyLevel.INTERMEDIATE: return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case DifficultyLevel.ADVANCED: return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getTypeIcon = (type: QuestionType) => {
    switch (type) {
      case QuestionType.BEHAVIORAL: return <Target className="h-4 w-4" />
      case QuestionType.TECHNICAL: return <Zap className="h-4 w-4" />
      case QuestionType.SYSTEM_DESIGN: return <BookOpen className="h-4 w-4" />
      default: return <Search className="h-4 w-4" />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-balance">Question Bank</h1>
          <p className="mt-2 text-muted-foreground text-pretty">
            Browse CS field-specific interview questions organized by category, difficulty, and type.
          </p>
        </div>

        <Tabs defaultValue="browse" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
            <TabsTrigger value="browse">Browse Questions</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
          </TabsList>

          <TabsContent value="categories" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <Card key={category.field} className="transition-all hover:shadow-md">
                  <CardHeader>
                    <CardTitle className="text-lg">{category.display_name}</CardTitle>
                    <CardDescription>{category.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Questions</span>
                        <Badge variant="secondary">{category.question_count}</Badge>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {category.subcategories.slice(0, 3).map((sub) => (
                          <Badge key={sub} variant="outline" className="text-xs">
                            {sub}
                          </Badge>
                        ))}
                        {category.subcategories.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{category.subcategories.length - 3} more
                          </Badge>
                        )}
                      </div>
                      <Button 
                        className="w-full" 
                        variant="outline"
                        onClick={() => {
                          setSelectedCategory(category.field)
                          // Switch to browse tab
                          const tabTrigger = document.querySelector('[value="browse"]') as HTMLButtonElement
                          tabTrigger?.click()
                        }}
                      >
                        Browse Questions
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="browse" className="space-y-6">
            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label className="text-sm font-medium">Field</label>
                    <Select value={selectedCategory} onValueChange={(value) => setSelectedCategory(value as CSField | "all")}>
                      <SelectTrigger>
                        <SelectValue placeholder="All fields" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Fields</SelectItem>
                        {categories.map((cat) => (
                          <SelectItem key={cat.field} value={cat.field}>
                            {cat.display_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Difficulty</label>
                    <Select value={selectedDifficulty} onValueChange={(value) => setSelectedDifficulty(value as DifficultyLevel | "all")}>
                      <SelectTrigger>
                        <SelectValue placeholder="All levels" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Levels</SelectItem>
                        <SelectItem value={DifficultyLevel.BEGINNER}>Beginner</SelectItem>
                        <SelectItem value={DifficultyLevel.INTERMEDIATE}>Intermediate</SelectItem>
                        <SelectItem value={DifficultyLevel.ADVANCED}>Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Type</label>
                    <Select value={selectedType} onValueChange={(value) => setSelectedType(value as QuestionType | "all")}>
                      <SelectTrigger>
                        <SelectValue placeholder="All types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value={QuestionType.BEHAVIORAL}>Behavioral</SelectItem>
                        <SelectItem value={QuestionType.TECHNICAL}>Technical</SelectItem>
                        <SelectItem value={QuestionType.SITUATIONAL}>Situational</SelectItem>
                        <SelectItem value={QuestionType.SYSTEM_DESIGN}>System Design</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Questions List */}
            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-pulse">Loading questions...</div>
                </div>
              ) : questions.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <p className="text-muted-foreground">No questions found with current filters.</p>
                  </CardContent>
                </Card>
              ) : (
                questions.map((question) => (
                  <Card key={question.id} className="transition-all hover:shadow-md">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2">
                            {getTypeIcon(question.question_type)}
                            <Badge variant="outline">{question.subcategory}</Badge>
                            <Badge className={getDifficultyColor(question.difficulty)}>
                              {question.difficulty}
                            </Badge>
                          </div>
                          <CardTitle className="text-base leading-relaxed">
                            {question.prompt}
                          </CardTitle>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground shrink-0">
                          <Clock className="h-4 w-4" />
                          <span className="text-sm">{question.time_hint_minutes} min</span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Expected Points */}
                        <div>
                          <p className="text-sm font-medium mb-2">Expected Points to Cover:</p>
                          <ul className="space-y-1">
                            {question.expected_points.map((point) => (
                              <li key={point.id} className="text-sm text-muted-foreground flex items-start gap-2">
                                <span className="text-primary">•</span>
                                <span>{point.bullet_text}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Tags */}
                        {question.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {question.tags.map((tag) => (
                              <Badge key={tag} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-2 pt-2">
                          <Link href={`/interview-prep/answer-practice?questionId=${question.id}`}>
                            <Button size="sm">Practice Answer</Button>
                          </Link>
                          <Link href={`/interview-prep/question/${question.id}/details`}>
                            <Button size="sm" variant="outline">View Details</Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}