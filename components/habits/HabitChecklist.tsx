'use client'

import { useState } from 'react'
import { HabitWithTodayLog } from '@/lib/types'
import { useToast } from '@/components/ui/Toast'
import clsx from 'clsx'

export function HabitChecklist({ initialHabits }: { initialHabits: HabitWithTodayLog[] }) {
  const [habits, setHabits] = useState(
    initialHabits.map(h => ({ ...h, checked: h.checked === 1 }))
  )
  const { showToast } = useToast()

  // Group by goal
  const groups = habits.reduce<Record<string, { name: string; color: string; habits: typeof habits }>>((acc, h) => {
    if (!acc[h.goal_id]) {
      acc[h.goal_id] = { name: h.goal_name, color: h.goal_color, habits: [] }
    }
    acc[h.goal_id].habits.push(h)
    return acc
  }, {})

  async function handleToggle(habitId: number, currentChecked: boolean) {
    // Optimistic update
    setHabits(prev => prev.map(h => h.id === habitId ? { ...h, checked: !currentChecked } : h))

    try {
      const res = currentChecked
        ? await fetch(`/api/habit-logs?habit_id=${habitId}`, { method: 'DELETE' })
        : await fetch('/api/habit-logs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ habit_id: habitId }),
          })

      if (!res.ok) throw new Error()
    } catch {
      // Revert
      setHabits(prev => prev.map(h => h.id === habitId ? { ...h, checked: currentChecked } : h))
      showToast("Couldn't save. Please try again.", 'error')
    }
  }

  if (Object.keys(groups).length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-text-muted text-sm">No habits to track today.</p>
        <p className="text-text-muted text-sm">Add habits to your goals to get started.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {Object.entries(groups).map(([goalId, group]) => {
        const allDone = group.habits.length > 0 && group.habits.every(h => h.checked)
        return (
          <div key={goalId} className="bg-surface border border-border rounded-xl overflow-hidden">
            {/* Group header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
              <div className="flex items-center gap-2.5">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: group.color }} />
                <span className="text-sm font-semibold text-text-primary">{group.name}</span>
              </div>
              {allDone && (
                <span className="text-xs font-medium text-emerald-400 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  All done!
                </span>
              )}
            </div>

            {/* Habit rows */}
            <div className="divide-y divide-border">
              {group.habits.map(habit => (
                <label
                  key={habit.id}
                  className="flex items-center gap-4 px-5 py-3.5 cursor-pointer hover:bg-surface-2 transition-colors"
                >
                  {/* Custom checkbox */}
                  <button
                    role="checkbox"
                    aria-checked={habit.checked}
                    onClick={() => handleToggle(habit.id, habit.checked)}
                    aria-label={habit.name}
                    className={clsx(
                      'w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all focus-visible:ring-2 focus-visible:ring-indigo-500',
                      habit.checked
                        ? 'border-emerald-500 bg-emerald-500'
                        : 'border-border hover:border-indigo-400'
                    )}
                  >
                    {habit.checked && (
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>

                  <span className={clsx(
                    'text-sm transition-colors select-none',
                    habit.checked ? 'line-through text-text-muted' : 'text-text-secondary'
                  )}>
                    {habit.name}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
