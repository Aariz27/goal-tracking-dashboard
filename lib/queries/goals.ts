import { getDb } from '@/lib/db'
import { Goal, GoalWithStats, HeatmapDay, Milestone, Habit } from '@/lib/types'
import { todayLocal, lastNDays } from '@/lib/dates'

export function getAllGoals(): Goal[] {
  const db = getDb()
  return db.prepare(`
    SELECT * FROM goals ORDER BY display_order ASC, created_at ASC
  `).all() as Goal[]
}

export function getActiveGoals(): Goal[] {
  const db = getDb()
  return db.prepare(`
    SELECT * FROM goals WHERE status = 'active' ORDER BY display_order ASC, created_at ASC
  `).all() as Goal[]
}

export function getGoalById(id: number): Goal | null {
  const db = getDb()
  return db.prepare(`SELECT * FROM goals WHERE id = ?`).get(id) as Goal | null
}

export function createGoal(data: {
  name: string
  description?: string
  target_metric?: string
  target_date?: string
  color?: string
}): Goal {
  const db = getDb()
  const maxOrder = (db.prepare(`SELECT MAX(display_order) as m FROM goals`).get() as { m: number | null }).m ?? -1
  const result = db.prepare(`
    INSERT INTO goals (name, description, target_metric, target_date, color, display_order)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    data.name,
    data.description ?? null,
    data.target_metric ?? null,
    data.target_date ?? null,
    data.color ?? '#6366f1',
    maxOrder + 1
  )
  return getGoalById(result.lastInsertRowid as number)!
}

export function updateGoal(id: number, data: Partial<{
  name: string
  description: string
  target_metric: string
  target_date: string
  color: string
  status: string
}>): Goal | null {
  const db = getDb()
  const fields = Object.entries(data)
    .filter(([, v]) => v !== undefined)
    .map(([k]) => `${k} = ?`)
    .join(', ')
  const values = Object.entries(data)
    .filter(([, v]) => v !== undefined)
    .map(([, v]) => v)
  if (!fields) return getGoalById(id)
  db.prepare(`UPDATE goals SET ${fields} WHERE id = ?`).run(...values, id)
  return getGoalById(id)
}

export function deleteGoal(id: number): void {
  const db = getDb()
  db.prepare(`DELETE FROM goals WHERE id = ?`).run(id)
}

export function getGoalWithStats(id: number): GoalWithStats | null {
  const goal = getGoalById(id)
  if (!goal) return null

  const db = getDb()
  const today = todayLocal()
  const days30 = lastNDays(30)

  const milestones = db.prepare(`
    SELECT * FROM milestones WHERE goal_id = ? ORDER BY display_order ASC, created_at ASC
  `).all(id) as Milestone[]

  const habits = db.prepare(`
    SELECT * FROM habits WHERE goal_id = ? ORDER BY display_order ASC, created_at ASC
  `).all(id) as Habit[]

  const activeHabits = habits.filter(h => h.active === 1)

  // Progress: milestone-based
  const totalMilestones = milestones.length
  const completedMilestones = milestones.filter(m => m.completed_at !== null).length
  const progress = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0

  // Streak and consistency
  const { streak, consistency30 } = calculateStreakAndConsistency(activeHabits.map(h => h.id), today, days30, db)

  // Heatmap: last 30 days
  const heatmap30: HeatmapDay[] = days30.map(date => {
    if (activeHabits.length === 0) return { date, count: 0, total: 0 }
    const rows = db.prepare(`
      SELECT COUNT(*) as count FROM habit_logs
      WHERE habit_id IN (${activeHabits.map(() => '?').join(',')})
      AND date = ?
    `).get(...activeHabits.map(h => h.id), date) as { count: number }
    return { date, count: rows.count, total: activeHabits.length }
  })

  return { ...goal, milestones, habits, progress, streak, consistency30, heatmap30 }
}

export function getActiveGoalsWithStats(): GoalWithStats[] {
  const goals = getActiveGoals()
  return goals.map(g => getGoalWithStats(g.id)!)
}

function calculateStreakAndConsistency(
  habitIds: number[],
  today: string,
  days30: string[],
  db: ReturnType<typeof getDb>
): { streak: number; consistency30: number } {
  if (habitIds.length === 0) return { streak: 0, consistency30: 0 }

  const placeholders = habitIds.map(() => '?').join(',')

  // Consistency: days in last 30 where ALL habits completed
  let consistentDays = 0
  for (const date of days30) {
    const row = db.prepare(`
      SELECT COUNT(*) as count FROM habit_logs
      WHERE habit_id IN (${placeholders}) AND date = ?
    `).get(...habitIds, date) as { count: number }
    if (row.count === habitIds.length) consistentDays++
  }
  const consistency30 = Math.round((consistentDays / 30) * 100)

  // Streak: consecutive days ending today (or yesterday) where ALL habits done
  let streak = 0
  const startDate = new Date(today + 'T00:00:00')

  // If today has no logs yet, start from yesterday
  const todayRow = db.prepare(`
    SELECT COUNT(*) as count FROM habit_logs
    WHERE habit_id IN (${placeholders}) AND date = ?
  `).get(...habitIds, today) as { count: number }

  let checkFrom = todayRow.count === habitIds.length ? startDate : new Date(startDate)
  if (todayRow.count < habitIds.length) {
    checkFrom.setDate(checkFrom.getDate() - 1)
  }

  for (let i = 0; i < 365; i++) {
    const dateStr = checkFrom.toISOString().split('T')[0]
    const row = db.prepare(`
      SELECT COUNT(*) as count FROM habit_logs
      WHERE habit_id IN (${placeholders}) AND date = ?
    `).get(...habitIds, dateStr) as { count: number }
    if (row.count === habitIds.length) {
      streak++
      checkFrom.setDate(checkFrom.getDate() - 1)
    } else {
      break
    }
  }

  return { streak, consistency30 }
}

export function getGlobalHeatmap90(): { date: string; count: number; total: number }[] {
  const db = getDb()
  const days = lastNDays(90)

  // All active habits across active goals
  const activeHabits = db.prepare(`
    SELECT h.id FROM habits h
    JOIN goals g ON h.goal_id = g.id
    WHERE h.active = 1 AND g.status = 'active'
  `).all() as { id: number }[]

  const total = activeHabits.length
  if (total === 0) return days.map(d => ({ date: d, count: 0, total: 0 }))

  const placeholders = activeHabits.map(() => '?').join(',')
  const ids = activeHabits.map(h => h.id)

  return days.map(date => {
    const row = db.prepare(`
      SELECT COUNT(*) as count FROM habit_logs
      WHERE habit_id IN (${placeholders}) AND date = ?
    `).get(...ids, date) as { count: number }
    return { date, count: row.count, total }
  })
}
