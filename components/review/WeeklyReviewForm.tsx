'use client'

import { useState } from 'react'
import { Goal } from '@/lib/types'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { formatShort } from '@/lib/dates'

interface GoalWithNote extends Goal {
  note: string
}

export function WeeklyReviewForm({ goals, weekStart }: { goals: GoalWithNote[]; weekStart: string }) {
  const [notes, setNotes] = useState<Record<number, string>>(
    Object.fromEntries(goals.map(g => [g.id, g.note]))
  )
  const [saving, setSaving] = useState(false)
  const { showToast } = useToast()

  async function handleSave() {
    setSaving(true)
    const reviews = goals.map(g => ({ goal_id: g.id, note: notes[g.id] ?? '' }))
    const res = await fetch('/api/weekly-reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviews }),
    })
    setSaving(false)
    if (!res.ok) { showToast('Failed to save review.', 'error'); return }
    showToast(`Review saved for week of ${formatShort(weekStart)}.`)
  }

  return (
    <div className="space-y-6">
      {goals.map(goal => (
        <div key={goal.id} className="bg-surface border border-border rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: goal.color }} />
            <span className="text-sm font-semibold text-text-primary">{goal.name}</span>
            {goal.target_metric && (
              <span className="text-xs text-text-muted">· {goal.target_metric}</span>
            )}
          </div>
          <div className="p-5">
            <textarea
              value={notes[goal.id] ?? ''}
              onChange={e => setNotes(prev => ({ ...prev, [goal.id]: e.target.value }))}
              placeholder="How did this week go for this goal?"
              rows={4}
              className="w-full bg-background border border-border rounded-md px-3 py-2.5 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y min-h-[120px]"
            />
          </div>
        </div>
      ))}

      <div className="pb-4">
        <Button loading={saving} onClick={handleSave} size="md">
          Save Review
        </Button>
      </div>
    </div>
  )
}
