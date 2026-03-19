import { getDb } from '@/lib/db'
import { Habit, HabitWithTodayLog } from '@/lib/types'
import { todayLocal } from '@/lib/dates'

export function getHabitsForGoal(goalId: number): Habit[] {
  const db = getDb()
  return db.prepare(`
    SELECT * FROM habits WHERE goal_id = ? ORDER BY display_order ASC, created_at ASC
  `).all(goalId) as Habit[]
}

export function getTodayHabits(): HabitWithTodayLog[] {
  const db = getDb()
  const today = todayLocal()
  return db.prepare(`
    SELECT h.*, g.name as goal_name, g.color as goal_color,
           CASE WHEN hl.id IS NOT NULL THEN 1 ELSE 0 END as checked
    FROM habits h
    JOIN goals g ON h.goal_id = g.id
    LEFT JOIN habit_logs hl ON hl.habit_id = h.id AND hl.date = ?
    WHERE h.active = 1 AND g.status = 'active'
    ORDER BY g.display_order ASC, g.created_at ASC, h.display_order ASC, h.created_at ASC
  `).all(today) as HabitWithTodayLog[]
}

export function createHabit(data: { goal_id: number; name: string }): Habit {
  const db = getDb()
  const maxOrder = (db.prepare(`SELECT MAX(display_order) as m FROM habits WHERE goal_id = ?`).get(data.goal_id) as { m: number | null }).m ?? -1
  const result = db.prepare(`
    INSERT INTO habits (goal_id, name, display_order) VALUES (?, ?, ?)
  `).run(data.goal_id, data.name, maxOrder + 1)
  return db.prepare(`SELECT * FROM habits WHERE id = ?`).get(result.lastInsertRowid) as Habit
}

export function setHabitActive(id: number, active: boolean): Habit {
  const db = getDb()
  db.prepare(`UPDATE habits SET active = ? WHERE id = ?`).run(active ? 1 : 0, id)
  return db.prepare(`SELECT * FROM habits WHERE id = ?`).get(id) as Habit
}

export function deleteHabit(id: number): void {
  const db = getDb()
  db.prepare(`DELETE FROM habits WHERE id = ?`).run(id)
}
