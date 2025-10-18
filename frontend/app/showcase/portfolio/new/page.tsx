"use client"

import { Navigation } from "@/components/navigation"
import { VideoUploader } from "@/components/video/VideoUploader"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Plus, X, Video } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

const availableRoles = [
  "Frontend Engineer",
  "Backend Engineer",
  "Full Stack Developer",
  "Senior Frontend Engineer",
  "React Developer",
  "Node.js Developer",
  "DevOps Engineer",
  "UI/UX Engineer",
]

export default function NewPortfolioPage() {
  const router = useRouter()
  const userId = "user_123" // Get from session/auth
  
  const [title, setTitle] = useState("")
  const [url, setUrl] = useState("")
  const [description, setDescription] = useState("")
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])

  const toggleRole = (role: string) => {
    setSelectedRoles((prev) => (prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Save portfolio item
    router.push("/showcase")
  }

  const handleVideoAnalysisComplete = () => {
    console.log("Video analysis complete!")
    // Optionally redirect or show success message
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-balance">Add Portfolio Item</h1>
          <p className="mt-2 text-muted-foreground text-pretty">
            Showcase your best work with project details or upload a video demonstration.
          </p>
        </div>

        {/* Tabs for different input methods */}
        <Tabs defaultValue="form" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="form">Project Form</TabsTrigger>
            <TabsTrigger value="video">
              <Video className="mr-2 h-4 w-4" />
              Upload Video
            </TabsTrigger>
          </TabsList>

          {/* Form Tab */}
          <TabsContent value="form">
            <Card>
              <CardHeader>
                <CardTitle>Project Details</CardTitle>
                <CardDescription>
                  Tell us about your project and what roles it demonstrates skills for
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Project Title</Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="E-commerce Dashboard"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="url">Project URL</Label>
                    <Input
                      id="url"
                      type="url"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://github.com/username/project"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe what you built, technologies used, and your role in the project..."
                      className="min-h-[120px]"
                      required
                    />
                  </div>

                  <div className="space-y-3">
                    <Label>Aligned Roles</Label>
                    <p className="text-sm text-muted-foreground">
                      Select roles this project demonstrates skills for
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {availableRoles.map((role) => (
                        <Badge
                          key={role}
                          variant={selectedRoles.includes(role) ? "default" : "outline"}
                          className="cursor-pointer"
                          onClick={() => toggleRole(role)}
                        >
                          {role}
                          {selectedRoles.includes(role) && <X className="ml-1 h-3 w-3" />}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button type="submit" className="flex-1" disabled={selectedRoles.length === 0}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add to Portfolio
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.push("/showcase")}
                      className="bg-transparent"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Video Upload Tab */}
          <TabsContent value="video">
            <VideoUploader userId={userId} onAnalysisComplete={handleVideoAnalysisComplete} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
