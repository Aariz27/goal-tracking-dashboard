import { getDb } from '@/lib/db'
import { WeeklyReview } from '@/lib/types'
import { currentWeekStart } from '@/lib/dates'

export function getWeeklyReviewsForCurrentWeek(): WeeklyReview[] {
  const db = getDb()
  const weekStart = currentWeekStart()
  return db.prepare(`
    SELECT * FROM weekly_reviews WHERE week_start = ?
  `).all(weekStart) as WeeklyReview[]
}

export function upsertWeeklyReviews(reviews: { goal_id: number; note: string }[]): void {
  const db = getDb()
  const weekStart = currentWeekStart()
  const upsert = db.prepare(`
    INSERT INTO weekly_reviews (goal_id, week_start, note, updated_at)
    VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(goal_id, week_start) DO UPDATE SET note = excluded.note, updated_at = CURRENT_TIMESTAMP
  `)
  const transaction = db.transaction(() => {
    for (const r of reviews) {
      upsert.run(r.goal_id, weekStart, r.note || null)
    }
  })
  transaction()
}
