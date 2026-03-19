export interface Goal {
  id: number
  name: string
  description: string | null
  target_metric: string | null
  target_date: string | null
  status: 'active' | 'completed' | 'archived'
  color: string
  display_order: number
  created_at: string
}

export interface Milestone {
  id: number
  goal_id: number
  name: string
  target_date: string | null
  completed_at: string | null
  display_order: number
  created_at: string
}

export interface Habit {
  id: number
  goal_id: number
  name: string
  active: number // 1 or 0
  display_order: number
  created_at: string
}

export interface HabitLog {
  id: number
  habit_id: number
  date: string
  completed: number
  completed_at: string
}

export interface WeeklyReview {
  id: number
  goal_id: number
  week_start: string
  note: string | null
  created_at: string
  updated_at: string
}

export interface GoalWithStats extends Goal {
  milestones: Milestone[]
  habits: Habit[]
  progress: number // 0–100
  streak: number
  consistency30: number // 0–100
  heatmap30: HeatmapDay[] // last 30 days
}

export interface HeatmapDay {
  date: string // YYYY-MM-DD
  count: number // habits completed that day
  total: number // total active habits for that goal
}

export interface HabitWithTodayLog extends Habit {
  goal_name: string
  goal_color: string
  checked: number // 1 or 0 from SQLite
}
