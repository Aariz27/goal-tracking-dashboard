import { getDb } from '@/lib/db'
import { todayLocal } from '@/lib/dates'

export function logHabit(habitId: number): void {
  const db = getDb()
  const today = todayLocal()
  db.prepare(`
    INSERT OR IGNORE INTO habit_logs (habit_id, date) VALUES (?, ?)
  `).run(habitId, today)
}

export function unlogHabit(habitId: number): void {
  const db = getDb()
  const today = todayLocal()
  db.prepare(`DELETE FROM habit_logs WHERE habit_id = ? AND date = ?`).run(habitId, today)
}
