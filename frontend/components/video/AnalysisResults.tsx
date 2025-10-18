// Analysis Results Display Component
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, Lightbulb, Sparkles, TrendingUp, AlertCircle, Award, Target } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { StructuredVideoAnalysis } from "@/lib/types/showcase"

interface AnalysisResultsProps {
  analysis: string
  suggestions?: string[] | null
  structuredAnalysis?: StructuredVideoAnalysis | null
  loading?: boolean
}

export function AnalysisResults({
  analysis,
  suggestions,
  structuredAnalysis,
  loading = false,
}: AnalysisResultsProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 animate-pulse" />
            Analyzing your video...
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="h-4 bg-muted animate-pulse rounded" />
            <div className="h-4 bg-muted animate-pulse rounded w-5/6" />
            <div className="h-4 bg-muted animate-pulse rounded w-4/6" />
          </div>
        </CardContent>
      </Card>
    )
  }

  // If we have structured analysis, use the enhanced UI
  if (structuredAnalysis) {
    return <StructuredAnalysisView analysis={structuredAnalysis} />
  }

  // Fallback to legacy text-based display
  return <LegacyAnalysisView analysis={analysis} suggestions={suggestions} />
}

// New structured analysis view with beautiful UI
function StructuredAnalysisView({ analysis }: { analysis: StructuredVideoAnalysis }) {
  const scoreColor = analysis.overall_score 
    ? analysis.overall_score >= 8 ? "text-green-600" 
    : analysis.overall_score >= 6 ? "text-yellow-600" 
    : "text-orange-600"
    : "text-gray-600"

  const scorePercentage = analysis.overall_score ? (analysis.overall_score / 10) * 100 : 0

  return (
    <div className="space-y-6">
      {/* Header with Score */}
      <Card className="border-2 border-primary/20">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Sparkles className="h-6 w-6 text-primary" />
                Analysis Complete
              </CardTitle>
              <CardDescription className="mt-2 text-base">
                {analysis.summary}
              </CardDescription>
            </div>
            {analysis.overall_score && (
              <div className="flex flex-col items-center gap-2 ml-4">
                <div className={`text-4xl font-bold ${scoreColor}`}>
                  {analysis.overall_score}/10
                </div>
                <Badge variant="secondary" className="gap-1">
                  <Award className="h-3 w-3" />
                  Overall Score
                </Badge>
              </div>
            )}
          </div>
        </CardHeader>
        {analysis.overall_score && (
          <CardContent>
            <Progress value={scorePercentage} className="h-2" />
          </CardContent>
        )}
      </Card>

      {/* Tabs for different sections */}
      <Tabs defaultValue="strengths" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="strengths" className="gap-2">
            <CheckCircle2 className="h-4 w-4" />
            Strengths
          </TabsTrigger>
          <TabsTrigger value="improvements" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Improvements
          </TabsTrigger>
          <TabsTrigger value="suggestions" className="gap-2">
            <Lightbulb className="h-4 w-4" />
            Action Plan
          </TabsTrigger>
        </TabsList>

        {/* Strengths Tab */}
        <TabsContent value="strengths" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                What You Did Well
              </CardTitle>
              <CardDescription>
                These are your strong points - keep doing these!
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.strengths.map((strength, index) => (
                  <div
                    key={index}
                    className="flex gap-3 p-4 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900"
                  >
                    <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-green-900 dark:text-green-100">
                        {strength.aspect}
                      </h4>
                      <p className="text-sm text-green-800 dark:text-green-200 mt-1">
                        {strength.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Areas for Improvement Tab */}
        <TabsContent value="improvements" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <TrendingUp className="h-5 w-5 text-orange-600" />
                Areas to Focus On
              </CardTitle>
              <CardDescription>
                Target these areas to level up your performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.areas_for_improvement.map((area, index) => (
                  <div
                    key={index}
                    className="flex gap-3 p-4 rounded-lg bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900"
                  >
                    <Target className="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-orange-900 dark:text-orange-100">
                        {area.area}
                      </h4>
                      <p className="text-sm text-orange-800 dark:text-orange-200 mt-1">
                        {area.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Actionable Suggestions Tab */}
        <TabsContent value="suggestions" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Lightbulb className="h-5 w-5 text-blue-600" />
                Your Action Plan
              </CardTitle>
              <CardDescription>
                Follow these specific steps to improve your performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {Object.entries(
                  analysis.actionable_suggestions.reduce((acc, suggestion) => {
                    if (!acc[suggestion.category]) {
                      acc[suggestion.category] = []
                    }
                    acc[suggestion.category].push(suggestion)
                    return acc
                  }, {} as Record<string, typeof analysis.actionable_suggestions>)
                ).map(([category, suggestions]) => (
                  <div key={category} className="space-y-3">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <Badge variant="outline" className="text-sm">
                        {category}
                      </Badge>
                    </h3>
                    <div className="space-y-3 ml-2">
                      {suggestions.map((suggestion, idx) => (
                        <div
                          key={idx}
                          className="flex gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900"
                        >
                          <Lightbulb className="h-4 w-4 text-blue-600 mt-1 flex-shrink-0" />
                          <div className="flex-1">
                            <h5 className="font-medium text-blue-900 dark:text-blue-100">
                              {suggestion.title}
                            </h5>
                            <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
                              {suggestion.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Success Footer */}
      <div className="flex justify-center pt-4">
        <Badge variant="secondary" className="gap-2 px-4 py-2">
          <CheckCircle2 className="h-4 w-4" />
          Analysis Complete - Keep practicing and improving!
        </Badge>
      </div>
    </div>
  )
}

// Legacy view for backward compatibility
function LegacyAnalysisView({ 
  analysis, 
  suggestions 
}: { 
  analysis: string
  suggestions?: string[] | null 
}) {
  return (
    <div className="space-y-6">
      {/* Analysis Text */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            AI Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm dark:prose-invert max-w-none">
            {analysis.split('\n').map((paragraph, index) => {
              // Handle markdown-style headers
              if (paragraph.startsWith('##')) {
                const text = paragraph.replace(/^##\s*/, '')
                return (
                  <h2 key={index} className="text-xl font-bold mt-6 mb-3">
                    {text}
                  </h2>
                )
              }
              
              if (paragraph.startsWith('###')) {
                const text = paragraph.replace(/^###\s*/, '')
                return (
                  <h3 key={index} className="text-lg font-semibold mt-4 mb-2">
                    {text}
                  </h3>
                )
              }
              
              // Handle bold text
              if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                const text = paragraph.replace(/\*\*/g, '')
                return (
                  <p key={index} className="font-semibold mt-3 mb-2">
                    {text}
                  </p>
                )
              }
              
              // Handle list items
              if (paragraph.trim().startsWith('-') || paragraph.trim().startsWith('*')) {
                return (
                  <p key={index} className="ml-4 mb-2 flex gap-2">
                    <span className="text-primary">•</span>
                    <span>{paragraph.replace(/^[-*]\s*/, '')}</span>
                  </p>
                )
              }
              
              // Regular paragraphs
              if (paragraph.trim()) {
                return (
                  <p key={index} className="mb-3">
                    {paragraph}
                  </p>
                )
              }
              
              return null
            })}
          </div>
        </CardContent>
      </Card>

      {/* Suggestions */}
      {suggestions && suggestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5" />
              Actionable Suggestions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {suggestions.map((suggestion, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{suggestion}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Success Badge */}
      <div className="flex justify-center">
        <Badge variant="secondary" className="gap-2">
          <CheckCircle2 className="h-4 w-4" />
          Analysis Complete
        </Badge>
      </div>
    </div>
  )
}
