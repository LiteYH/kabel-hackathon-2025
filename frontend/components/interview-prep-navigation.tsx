"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { 
  BookOpen, 
  ClipboardCheck, 
  MessageSquare, 
  BarChart3, 
  PlayCircle,
  FileText,
  Target,
  Users
} from "lucide-react"

const navItems = [
  { href: "/interview-prep", label: "Overview", icon: BarChart3 },
  { href: "/interview-prep/questions", label: "Practice Questions", icon: MessageSquare },
  { href: "/interview-prep/resources", label: "Resources", icon: BookOpen },
  { href: "/interview-prep/history", label: "Session History", icon: FileText },
  { href: "/interview-prep/new", label: "Start Practice", icon: PlayCircle },
]

export function InterviewPrepNavigation() {
  const pathname = usePathname()

  return (
    <div className="border-b border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-12 items-center gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href || 
              (item.href !== "/interview-prep" && pathname.startsWith(item.href))
            
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  size="sm"
                  className={cn(
                    "gap-2 whitespace-nowrap",
                    isActive && "bg-secondary"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Button>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}