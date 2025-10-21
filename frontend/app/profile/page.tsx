"use client"

import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useState, useEffect } from "react"
import { 
  Upload, 
  FileText, 
  Sparkles, 
  X, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Github,
  Award,
  ChevronRight
} from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface MCQQuestion {
  id: number
  question: string
  options: string[]
  difficulty: string
  points: number
}

interface MCQAnswer {
  question_id: number
  selected_answer: number
}

interface VerificationStatus {
  is_verified: boolean
  score?: number
  total_points?: number
  percentage?: number
  verified_at?: string
  github_username?: string
  project_name?: string
}

interface GitHubRepo {
  name: string
  full_name: string
  description: string
  language: string
  stars: number
  forks: number
  url: string
}

type Step = 'github' | 'resume' | 'project' | 'quiz' | 'result'

export default function ProfilePage() {
  const [currentStep, setCurrentStep] = useState<Step>('github')
  const [githubUsername, setGithubUsername] = useState("")
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [projectsFromResume, setProjectsFromResume] = useState<string[]>([])
  const [githubRepos, setGithubRepos] = useState<GitHubRepo[]>([])
  const [selectedProject, setSelectedProject] = useState("")
  const [mcqQuestions, setMcqQuestions] = useState<MCQQuestion[]>([])
  const [userAnswers, setUserAnswers] = useState<Map<number, number>>(new Map())
  const [sessionId, setSessionId] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus | null>(null)
  const [quizResult, setQuizResult] = useState<any>(null)

  // Check verification status on mount
  useEffect(() => {
    const savedUsername = localStorage.getItem('github_username')
    if (savedUsername) {
      setGithubUsername(savedUsername)
      checkVerificationStatus(savedUsername)
    }
  }, [])

  const checkVerificationStatus = async (username: string) => {
    try {
      const response = await fetch(`http://localhost:8000/api/v1/verification/status/${username}`)
      if (response.ok) {
        const data = await response.json()
        setVerificationStatus(data)
        if (data.is_verified) {
          setCurrentStep('result')
        }
      }
    } catch (err) {
      console.error("Error checking verification status:", err)
    }
  }

  const handleGithubSubmit = async () => {
    if (!githubUsername.trim()) {
      setError("Please enter a GitHub username")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Validate GitHub username and fetch repos
      const response = await fetch(`http://localhost:8000/api/v1/verification/github/repos/${githubUsername}?max_repos=15`)
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: "GitHub user not found" }))
        throw new Error(errorData.detail || "Failed to fetch GitHub repositories")
      }

      const data = await response.json()
      setGithubRepos(data.repositories)
      localStorage.setItem('github_username', githubUsername)
      setCurrentStep('resume')
      
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
        setResumeFile(file)
        setError(null)
      } else {
        setError("Please upload a PDF file")
        setResumeFile(null)
      }
    }
  }

  const handleResumeUpload = async () => {
    if (!resumeFile) {
      setError("Please upload a resume")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append("resume", resumeFile)
      formData.append("github_username", githubUsername)

      const response = await fetch("http://localhost:8000/api/v1/verification/upload-resume", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: "Failed to process resume" }))
        throw new Error(errorData.detail || `Server error: ${response.status}`)
      }

      const data = await response.json()
      setProjectsFromResume(data.projects_found)
      setCurrentStep('project')
      
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred while processing the resume")
    } finally {
      setIsLoading(false)
    }
  }

  const handleGenerateQuiz = async () => {
    if (!selectedProject) {
      setError("Please select a project")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("http://localhost:8000/api/v1/verification/generate-mcq", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          github_username: githubUsername,
          project_name: selectedProject,
          num_questions: 10
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: "Failed to generate quiz" }))
        throw new Error(errorData.detail || "Failed to generate quiz")
      }

      const data = await response.json()
      setMcqQuestions(data.questions)
      setSessionId(data.session_id)
      setUserAnswers(new Map())
      setCurrentStep('quiz')
      
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred while generating the quiz")
    } finally {
      setIsLoading(false)
    }
  }

  const handleAnswerSelect = (questionId: number, answerIndex: number) => {
    const newAnswers = new Map(userAnswers)
    newAnswers.set(questionId, answerIndex)
    setUserAnswers(newAnswers)
  }

  const handleSubmitQuiz = async () => {
    if (userAnswers.size !== mcqQuestions.length) {
      setError(`Please answer all ${mcqQuestions.length} questions`)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const answers: MCQAnswer[] = Array.from(userAnswers.entries()).map(([question_id, selected_answer]) => ({
        question_id,
        selected_answer
      }))

      const response = await fetch("http://localhost:8000/api/v1/verification/submit-answers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          session_id: sessionId,
          answers: answers
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: "Failed to submit answers" }))
        throw new Error(errorData.detail || "Failed to submit answers")
      }

      const data = await response.json()
      setQuizResult(data)
      
      if (data.is_verified) {
        await checkVerificationStatus(githubUsername)
      }
      
      setCurrentStep('result')
      
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred while submitting answers")
    } finally {
      setIsLoading(false)
    }
  }

  const resetVerification = () => {
    setCurrentStep('github')
    setGithubUsername("")
    setResumeFile(null)
    setProjectsFromResume([])
    setGithubRepos([])
    setSelectedProject("")
    setMcqQuestions([])
    setUserAnswers(new Map())
    setSessionId("")
    setVerificationStatus(null)
    setQuizResult(null)
    setError(null)
    localStorage.removeItem('github_username')
  }

  const getScoreColor = (percentage: number) => {
    if (percentage >= 70) return "text-green-600"
    if (percentage >= 50) return "text-yellow-600"
    return "text-red-600"
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Profile Verification</h1>
          <p className="mt-2 text-muted-foreground">
            Verify your projects through AI-powered assessment
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[
              { id: 'github', label: 'GitHub' },
              { id: 'resume', label: 'Resume' },
              { id: 'project', label: 'Project' },
              { id: 'quiz', label: 'Quiz' },
              { id: 'result', label: 'Result' }
            ].map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                  currentStep === step.id 
                    ? 'border-primary bg-primary text-primary-foreground' 
                    : ['github', 'resume', 'project', 'quiz', 'result'].indexOf(currentStep) > index
                    ? 'border-green-500 bg-green-500 text-white'
                    : 'border-muted bg-muted'
                }`}>
                  {['github', 'resume', 'project', 'quiz', 'result'].indexOf(currentStep) > index ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <span className="text-sm font-medium">{index + 1}</span>
                  )}
                </div>
                <span className="ml-2 text-sm font-medium">{step.label}</span>
                {index < 4 && <ChevronRight className="mx-4 h-4 w-4 text-muted-foreground" />}
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}

        {/* Step 1: GitHub Username */}
        {currentStep === 'github' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Github className="h-5 w-5" />
                Enter Your GitHub Username
              </CardTitle>
              <CardDescription>We'll use your GitHub profile to verify your projects</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="github-username">GitHub Username</Label>
                <Input
                  id="github-username"
                  placeholder="e.g., octocat"
                  value={githubUsername}
                  onChange={(e) => setGithubUsername(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleGithubSubmit()}
                />
              </div>
              <Button onClick={handleGithubSubmit} disabled={isLoading || !githubUsername.trim()}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Validating...
                  </>
                ) : (
                  <>
                    Continue
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Resume Upload */}
        {currentStep === 'resume' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Upload Your Resume
              </CardTitle>
              <CardDescription>Upload your resume in PDF format to extract project information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label
                  htmlFor="resume-upload"
                  className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-muted-foreground/25 transition-colors hover:border-muted-foreground/50"
                >
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {resumeFile ? resumeFile.name : "Click to upload PDF"}
                  </span>
                  <Input
                    id="resume-upload"
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </Label>
              </div>

              {resumeFile && (
                <div className="flex items-center gap-2 rounded-lg border bg-muted/50 p-3">
                  <FileText className="h-5 w-5 text-primary" />
                  <span className="flex-1 text-sm">{resumeFile.name}</span>
                  <Button variant="ghost" size="sm" onClick={() => setResumeFile(null)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setCurrentStep('github')}>
                  Back
                </Button>
                <Button onClick={handleResumeUpload} disabled={isLoading || !resumeFile}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      Continue
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Project Selection */}
        {currentStep === 'project' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Select a Project to Verify
              </CardTitle>
              <CardDescription>Choose one of your projects for verification</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {projectsFromResume.length > 0 && (
                <div>
                  <h3 className="mb-3 font-semibold">Projects from Resume:</h3>
                  <div className="grid gap-2">
                    {projectsFromResume.map((project) => (
                      <Badge key={project} variant="secondary">
                        {project}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="project-select">Select GitHub Repository</Label>
                <Select value={selectedProject} onValueChange={setSelectedProject}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a repository" />
                  </SelectTrigger>
                  <SelectContent>
                    {githubRepos.map((repo) => (
                      <SelectItem key={repo.name} value={repo.name}>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{repo.name}</span>
                          {repo.language && (
                            <Badge variant="outline" className="text-xs">
                              {repo.language}
                            </Badge>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedProject && (
                <div className="rounded-lg border bg-muted/50 p-4">
                  {githubRepos.find(r => r.name === selectedProject)?.description || "No description"}
                </div>
              )}

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setCurrentStep('resume')}>
                  Back
                </Button>
                <Button onClick={handleGenerateQuiz} disabled={isLoading || !selectedProject}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating Quiz...
                    </>
                  ) : (
                    <>
                      Generate Quiz
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: MCQ Quiz */}
        {currentStep === 'quiz' && (
          <Card>
            <CardHeader>
              <CardTitle>Knowledge Verification Quiz</CardTitle>
              <CardDescription>
                Answer questions about your project. You need 70% to get verified.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="mb-4">
                <Progress 
                  value={(userAnswers.size / mcqQuestions.length) * 100} 
                  className="h-2" 
                />
                <p className="mt-2 text-sm text-muted-foreground">
                  {userAnswers.size} of {mcqQuestions.length} questions answered
                </p>
              </div>

              {mcqQuestions.map((question, index) => (
                <div key={question.id} className="space-y-3 rounded-lg border p-4">
                  <div className="flex items-start justify-between">
                    <h3 className="font-medium">
                      {index + 1}. {question.question}
                    </h3>
                    <Badge variant={
                      question.difficulty === 'easy' ? 'secondary' :
                      question.difficulty === 'medium' ? 'default' : 'destructive'
                    }>
                      {question.points} pts
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    {question.options.map((option, optionIndex) => (
                      <button
                        key={optionIndex}
                        onClick={() => handleAnswerSelect(question.id, optionIndex)}
                        className={`w-full rounded-lg border p-3 text-left transition-colors ${
                          userAnswers.get(question.id) === optionIndex
                            ? 'border-primary bg-primary/10'
                            : 'hover:bg-muted/50'
                        }`}
                      >
                        <span className="font-medium">{String.fromCharCode(65 + optionIndex)}.</span> {option}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setCurrentStep('project')}>
                  Back
                </Button>
                <Button 
                  onClick={handleSubmitQuiz} 
                  disabled={isLoading || userAnswers.size !== mcqQuestions.length}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit Quiz
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 5: Result */}
        {currentStep === 'result' && (quizResult || verificationStatus) && (
          <Card className={
            (quizResult?.is_verified || verificationStatus?.is_verified)
              ? "border-green-500 bg-green-50/50"
              : "border-yellow-500 bg-yellow-50/50"
          }>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {(quizResult?.is_verified || verificationStatus?.is_verified) ? (
                  <>
                    <Award className="h-6 w-6 text-green-600" />
                    Verification Successful!
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-6 w-6 text-yellow-600" />
                    Verification Incomplete
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {quizResult && (
                <>
                  <div className="text-center">
                    <div className={`text-6xl font-bold ${getScoreColor(quizResult.percentage)}`}>
                      {Math.round(quizResult.percentage)}%
                    </div>
                    <p className="mt-2 text-muted-foreground">
                      {quizResult.correct_answers} out of {quizResult.total_questions} correct
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {quizResult.score} / {quizResult.total_points} points
                    </p>
                  </div>

                  <div className={`rounded-lg p-4 ${
                    quizResult.is_verified 
                      ? 'bg-green-100 text-green-900'
                      : 'bg-yellow-100 text-yellow-900'
                  }`}>
                    <p className="text-center font-medium">{quizResult.message}</p>
                  </div>
                </>
              )}

              {verificationStatus?.is_verified && (
                <div className="space-y-2 rounded-lg border bg-background p-4">
                  <h3 className="font-semibold">Verification Details</h3>
                  <p className="text-sm"><strong>GitHub:</strong> {verificationStatus.github_username}</p>
                  <p className="text-sm"><strong>Project:</strong> {verificationStatus.project_name}</p>
                  {verificationStatus.verified_at && (
                    <p className="text-sm">
                      <strong>Verified:</strong> {new Date(verificationStatus.verified_at).toLocaleDateString()}
                    </p>
                  )}
                </div>
              )}

              <Button onClick={resetVerification} className="w-full">
                Start New Verification
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Info Sidebar */}
        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>How It Works</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <p>Enter your GitHub username to validate your account</p>
              </div>
              <div className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <p>Upload your resume to identify your projects</p>
              </div>
              <div className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <p>Select a project from your GitHub repositories</p>
              </div>
              <div className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <p>Answer AI-generated questions about your project</p>
              </div>
              <div className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <p>Score 70% or higher to get verified</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
