"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Upload, FileText, Loader2, CheckCircle2, XCircle } from "lucide-react"
import { QuizCard } from "@/components/quiz-card"
import { Navigation } from "@/components/navigation"

interface QuizQuestion {
  id: number
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

interface QuizData {
  questions: QuizQuestion[]
}

export default function CertValidationPage() {
  const [uploadMethod, setUploadMethod] = useState<"file" | "description">("description")
  const [certDescription, setCertDescription] = useState("")
  const [certFile, setCertFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [quizData, setQuizData] = useState<QuizData | null>(null)
  const [error, setError] = useState<string>("")
  const [success, setSuccess] = useState(false)
  const [field, setField] = useState<string>("")

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCertFile(e.target.files[0])
      setError("")
    }
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    setError("")
    setSuccess(false)
    setQuizData(null)

    try {
      const formData = new FormData()
      
      if (uploadMethod === "file" && certFile) {
        formData.append("cert_file", certFile)
      } else if (uploadMethod === "description" && certDescription) {
        formData.append("cert_description", certDescription)
      } else {
        setError("Please provide either a certificate file or description")
        setIsLoading(false)
        return
      }

      const response = await fetch("http://localhost:8000/api/v1/transparency/validate-certificate", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Failed to validate certificate")
      }

      const data = await response.json()
      setQuizData(data.quiz)
      setField(uploadMethod === "description" ? certDescription.split(" ")[0] : "Certification")
      setSuccess(true)
      
      // Save to local storage
      const savedQuizzes = JSON.parse(localStorage.getItem("certQuizzes") || "[]")
      savedQuizzes.push({
        timestamp: new Date().toISOString(),
        method: uploadMethod,
        quiz: data.quiz,
      })
      localStorage.setItem("certQuizzes", JSON.stringify(savedQuizzes))
    } catch (err: any) {
      setError(err.message || "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuizComplete = (results: any) => {
    // Save results to local storage
    const savedResults = JSON.parse(localStorage.getItem("quizResults") || "[]")
    savedResults.push({
      timestamp: new Date().toISOString(),
      field: field,
      results: results,
    })
    localStorage.setItem("quizResults", JSON.stringify(savedResults))
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto py-8 px-4 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Certificate Validation</h1>
          <p className="text-muted-foreground">
            Upload your certificate or describe it to receive a personalized knowledge quiz
          </p>
        </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Left Column: Input */}
        <Card>
          <CardHeader>
            <CardTitle>Submit Certificate</CardTitle>
            <CardDescription>
              Choose to upload a PDF certificate or provide a text description
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={uploadMethod} onValueChange={(v) => setUploadMethod(v as "file" | "description")}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="description">Description</TabsTrigger>
                <TabsTrigger value="file">Upload PDF</TabsTrigger>
              </TabsList>
              
              <TabsContent value="description" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="description">Certificate Description</Label>
                  <Textarea
                    id="description"
                    placeholder="E.g., AWS Certified Solutions Architect - Associate certification covering cloud infrastructure, security, and deployment..."
                    value={certDescription}
                    onChange={(e) => setCertDescription(e.target.value)}
                    rows={8}
                    className="resize-none"
                  />
                </div>
              </TabsContent>
              
              <TabsContent value="file" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="file">Upload PDF Certificate</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="file"
                      type="file"
                      accept=".pdf"
                      onChange={handleFileChange}
                      className="cursor-pointer"
                    />
                  </div>
                  {certFile && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FileText className="w-4 h-4" />
                      <span>{certFile.name}</span>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>

            <Button 
              onClick={handleSubmit} 
              disabled={isLoading || (uploadMethod === "description" && !certDescription) || (uploadMethod === "file" && !certFile)}
              className="w-full mt-6"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Generate Quiz
                </>
              )}
            </Button>

            {error && (
              <div className="mt-4 p-3 bg-destructive/10 border border-destructive rounded-md flex items-start gap-2">
                <XCircle className="w-5 h-5 text-destructive mt-0.5" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            {success && !error && (
              <div className="mt-4 p-3 bg-green-500/10 border border-green-500 rounded-md flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5" />
                <p className="text-sm text-green-600 dark:text-green-400">Quiz generated successfully!</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right Column: Quiz Display */}
        <div className="space-y-6">
          {quizData ? (
            <QuizCard 
              questions={quizData.questions} 
              field={field}
              onComplete={handleQuizComplete}
            />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Knowledge Quiz</CardTitle>
                <CardDescription>
                  Test your understanding of the certificate&apos;s field
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <FileText className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Submit a certificate to generate an interactive quiz
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Quiz History */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Quiz History</CardTitle>
          <CardDescription>Previously generated quizzes (stored locally)</CardDescription>
        </CardHeader>
        <CardContent>
          <QuizHistory />
        </CardContent>
      </Card>
      </div>
    </div>
  )
}

function QuizHistory() {
  const [history, setHistory] = useState<any[]>([])

  useState(() => {
    const saved = localStorage.getItem("certQuizzes")
    if (saved) {
      setHistory(JSON.parse(saved))
    }
  })

  if (history.length === 0) {
    return <p className="text-sm text-muted-foreground">No quiz history yet</p>
  }

  return (
    <div className="space-y-2">
      {history.slice(-5).reverse().map((item, idx) => (
        <div key={idx} className="p-3 border rounded-md text-sm">
          <div className="flex justify-between items-start">
            <span className="font-medium">Quiz #{history.length - idx}</span>
            <span className="text-xs text-muted-foreground">
              {new Date(item.timestamp).toLocaleString()}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Method: {item.method}</p>
        </div>
      ))}
    </div>
  )
}
