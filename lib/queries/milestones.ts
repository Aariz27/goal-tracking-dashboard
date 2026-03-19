import { getDb } from '@/lib/db'
import { Milestone } from '@/lib/types'

export function getMilestonesForGoal(goalId: number): Milestone[] {
  const db = getDb()
  return db.prepare(`
    SELECT * FROM milestones WHERE goal_id = ? ORDER BY display_order ASC, created_at ASC
  `).all(goalId) as Milestone[]
}

export function createMilestone(data: { goal_id: number; name: string; target_date?: string }): Milestone {
  const db = getDb()
  const maxOrder = (db.prepare(`SELECT MAX(display_order) as m FROM milestones WHERE goal_id = ?`).get(data.goal_id) as { m: number | null }).m ?? -1
  const result = db.prepare(`
    INSERT INTO milestones (goal_id, name, target_date, display_order)
    VALUES (?, ?, ?, ?)
  `).run(data.goal_id, data.name, data.target_date ?? null, maxOrder + 1)
  return db.prepare(`SELECT * FROM milestones WHERE id = ?`).get(result.lastInsertRowid) as Milestone
}

export function toggleMilestone(id: number): Milestone {
  const db = getDb()
  const m = db.prepare(`SELECT * FROM milestones WHERE id = ?`).get(id) as Milestone
  if (m.completed_at) {
    db.prepare(`UPDATE milestones SET completed_at = NULL WHERE id = ?`).run(id)
  } else {
    db.prepare(`UPDATE milestones SET completed_at = CURRENT_TIMESTAMP WHERE id = ?`).run(id)
  }
  return db.prepare(`SELECT * FROM milestones WHERE id = ?`).get(id) as Milestone
}

export function deleteMilestone(id: number): void {
  const db = getDb()
  db.prepare(`DELETE FROM milestones WHERE id = ?`).run(id)
}
