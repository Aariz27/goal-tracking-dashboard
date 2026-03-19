'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Goal } from '@/lib/types'
import { Button } from '@/components/ui/Button'
import { GoalForm } from './GoalForm'
import { useToast } from '@/components/ui/Toast'
import clsx from 'clsx'

const STATUS_LABELS = {
  active: { label: 'Active', color: 'text-emerald-400 bg-emerald-400/10' },
  completed: { label: 'Completed', color: 'text-blue-400 bg-blue-400/10' },
  archived: { label: 'Archived', color: 'text-text-muted bg-surface-2' },
}

export function GoalsList({ initialGoals }: { initialGoals: Goal[] }) {
  const [showForm, setShowForm] = useState(false)
  const router = useRouter()
  const { showToast } = useToast()

  async function handleCreate(data: Record<string, string>) {
    const res = await fetch('/api/goals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) { showToast('Failed to create goal', 'error'); return }
    const goal = await res.json()
    showToast('Goal created.')
    router.push(`/goals/${goal.id}`)
  }

  const active = initialGoals.filter(g => g.status === 'active')
  const inactive = initialGoals.filter(g => g.status !== 'active')

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Goals</h1>
          <p className="text-sm text-text-muted mt-1">{active.length} active goal{active.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => setShowForm(v => !v)}>
          {showForm ? 'Cancel' : '+ New Goal'}
        </Button>
      </div>

      {/* Create form */}
      {showForm && (
        <div className="bg-surface border border-border rounded-xl p-6">
          <h2 className="text-sm font-semibold text-text-primary mb-4">New Goal</h2>
          <GoalForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} submitLabel="Create Goal" />
        </div>
      )}

      {/* Active goals */}
      {active.length === 0 && !showForm ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-text-muted text-sm mb-4">No active goals. Create your first one above.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {active.map(goal => <GoalRow key={goal.id} goal={goal} />)}
        </div>
      )}

      {/* Completed / Archived */}
      {inactive.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-text-muted uppercase tracking-wider">Completed & Archived</p>
          {inactive.map(goal => <GoalRow key={goal.id} goal={goal} />)}
        </div>
      )}
    </div>
  )
}

function GoalRow({ goal }: { goal: Goal }) {
  const router = useRouter()
  const status = STATUS_LABELS[goal.status]

  return (
    <button
      onClick={() => router.push(`/goals/${goal.id}`)}
      className="w-full flex items-center justify-between gap-4 bg-surface border border-border rounded-xl px-5 py-4 hover:border-[#3f3f46] transition-all text-left group"
      style={{ borderLeftColor: goal.color, borderLeftWidth: 3 }}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: goal.color }} />
        <span className="text-sm font-medium text-text-primary group-hover:text-white truncate">{goal.name}</span>
        {goal.target_metric && (
          <span className="text-xs text-text-muted hidden sm:inline truncate">{goal.target_metric}</span>
        )}
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium', status.color)}>
          {status.label}
        </span>
        {goal.target_date && (
          <span className="text-xs text-text-muted">{goal.target_date}</span>
        )}
        <svg className="w-4 h-4 text-text-muted group-hover:text-text-secondary" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </button>
  )
}
