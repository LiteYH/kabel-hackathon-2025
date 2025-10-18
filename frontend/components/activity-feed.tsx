import { CheckCircle2, Video, Briefcase, Target, Users } from "lucide-react"

const activities = [
  {
    id: 1,
    type: "pitch",
    title: "Recorded elevator pitch",
    time: "2 hours ago",
    icon: Video,
    color: "text-accent",
  },
  {
    id: 2,
    type: "interview",
    title: "Completed mock interview",
    time: "1 day ago",
    icon: Briefcase,
    color: "text-success",
  },
  {
    id: 3,
    type: "job",
    title: "Viewed Senior Frontend Engineer",
    time: "2 days ago",
    icon: Target,
    color: "text-primary",
  },
  {
    id: 4,
    type: "mentor",
    title: "Requested mentorship from Sarah Chen",
    time: "3 days ago",
    icon: Users,
    color: "text-warning",
  },
  {
    id: 5,
    type: "achievement",
    title: "Completed 5-day pitch streak",
    time: "4 days ago",
    icon: CheckCircle2,
    color: "text-success",
  },
]

export function ActivityFeed() {
  return (
    <div className="space-y-4">
      {activities.map((activity) => {
        const Icon = activity.icon
        return (
          <div key={activity.id} className="flex gap-3">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted ${activity.color}`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">{activity.title}</p>
              <p className="text-xs text-muted-foreground">{activity.time}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
