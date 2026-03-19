'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { GoalWithStats, Milestone, Habit } from '@/lib/types'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { GoalForm } from './GoalForm'
import { useToast } from '@/components/ui/Toast'
import { formatShort } from '@/lib/dates'
import clsx from 'clsx'

const STATUS_OPTIONS = ['active', 'completed', 'archived'] as const

export function GoalDetail({ goal: initialGoal }: { goal: GoalWithStats }) {
  const [goal, setGoal] = useState(initialGoal)
  const [milestones, setMilestones] = useState(initialGoal.milestones)
  const [habits, setHabits] = useState(initialGoal.habits)
  const [editing, setEditing] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [newMilestone, setNewMilestone] = useState('')
  const [newHabit, setNewHabit] = useState('')
  const [addingMilestone, setAddingMilestone] = useState(false)
  const [addingHabit, setAddingHabit] = useState(false)
  const { showToast } = useToast()
  const router = useRouter()

  // Derived
  const totalMilestones = milestones.length
  const completedMilestones = milestones.filter(m => m.completed_at).length
  const progress = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0

  // Edit goal
  async function handleEdit(data: Record<string, string>) {
    const res = await fetch(`/api/goals/${goal.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) { showToast('Failed to update goal', 'error'); return }
    const updated = await res.json()
    setGoal(g => ({ ...g, ...updated }))
    setEditing(false)
    showToast('Goal updated.')
  }

  // Status change
  async function handleStatusChange(status: string) {
    const res = await fetch(`/api/goals/${goal.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (!res.ok) { showToast('Failed to update status', 'error'); return }
    const updated = await res.json()
    setGoal(g => ({ ...g, status: updated.status }))
    showToast(`Goal marked as ${status}.`)
  }

  // Delete goal
  async function handleDelete() {
    setDeleteLoading(true)
    const res = await fetch(`/api/goals/${goal.id}`, { method: 'DELETE' })
    setDeleteLoading(false)
    if (!res.ok) { showToast('Failed to delete goal', 'error'); return }
    showToast('Goal deleted.', 'error')
    router.push('/goals')
  }

  // Add milestone
  async function handleAddMilestone(e: React.FormEvent) {
    e.preventDefault()
    if (!newMilestone.trim()) return
    setAddingMilestone(true)
    const res = await fetch('/api/milestones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal_id: goal.id, name: newMilestone.trim() }),
    })
    setAddingMilestone(false)
    if (!res.ok) { showToast('Failed to add milestone', 'error'); return }
    const m = await res.json()
    setMilestones(prev => [...prev, m])
    setNewMilestone('')
  }

  // Toggle milestone
  async function handleToggleMilestone(id: number) {
    const res = await fetch(`/api/milestones/${id}`, { method: 'PATCH' })
    if (!res.ok) { showToast('Failed to update milestone', 'error'); return }
    const updated = await res.json()
    setMilestones(prev => prev.map(m => m.id === id ? updated : m))
  }

  // Delete milestone
  async function handleDeleteMilestone(id: number) {
    const res = await fetch(`/api/milestones/${id}`, { method: 'DELETE' })
    if (!res.ok) { showToast('Failed to delete milestone', 'error'); return }
    setMilestones(prev => prev.filter(m => m.id !== id))
  }

  // Add habit
  async function handleAddHabit(e: React.FormEvent) {
    e.preventDefault()
    if (!newHabit.trim()) return
    setAddingHabit(true)
    const res = await fetch('/api/habits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal_id: goal.id, name: newHabit.trim() }),
    })
    setAddingHabit(false)
    if (!res.ok) { showToast('Failed to add habit', 'error'); return }
    const h = await res.json()
    setHabits(prev => [...prev, h])
    setNewHabit('')
  }

  // Toggle habit active
  async function handleToggleHabitActive(id: number, currentActive: number) {
    const newActive = currentActive === 1 ? false : true
    const res = await fetch(`/api/habits/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: newActive }),
    })
    if (!res.ok) { showToast('Failed to update habit', 'error'); return }
    const updated = await res.json()
    setHabits(prev => prev.map(h => h.id === id ? { ...h, active: updated.active } : h))
  }

  // Delete habit
  const [habitDeleteConfirm, setHabitDeleteConfirm] = useState<number | null>(null)
  async function handleDeleteHabit(id: number) {
    const res = await fetch(`/api/habits/${id}`, { method: 'DELETE' })
    if (!res.ok) { showToast('Failed to delete habit', 'error'); return }
    setHabits(prev => prev.filter(h => h.id !== id))
    setHabitDeleteConfirm(null)
  }

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Header */}
      {editing ? (
        <div className="bg-surface border border-border rounded-xl p-6">
          <h2 className="text-sm font-semibold text-text-primary mb-4">Edit Goal</h2>
          <GoalForm
            initialValues={{ name: goal.name, description: goal.description ?? '', target_metric: goal.target_metric ?? '', target_date: goal.target_date ?? '', color: goal.color }}
            onSubmit={handleEdit}
            onCancel={() => setEditing(false)}
            submitLabel="Save Changes"
          />
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-xl p-6" style={{ borderLeftColor: goal.color, borderLeftWidth: 3 }}>
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h1 className="text-xl font-bold text-text-primary">{goal.name}</h1>
              {goal.description && <p className="text-sm text-text-muted mt-1">{goal.description}</p>}
              {goal.target_metric && (
                <p className="text-sm text-text-secondary mt-1">
                  Target: <span className="font-medium">{goal.target_metric}</span>
                  {goal.target_date && <span className="text-text-muted"> · Due {formatShort(goal.target_date)}</span>}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {/* Status selector */}
              <select
                value={goal.status}
                onChange={e => handleStatusChange(e.target.value)}
                className="text-xs bg-surface-2 border border-border rounded-lg px-2.5 py-1.5 text-text-secondary focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {STATUS_OPTIONS.map(s => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
              <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>Edit</Button>
              <Button size="sm" variant="danger" onClick={() => setShowDeleteModal(true)}>Delete</Button>
            </div>
          </div>

          {/* Progress */}
          <div>
            <div className="flex justify-between text-xs text-text-muted mb-1.5">
              <span>Milestone progress</span>
              <span>{completedMilestones}/{totalMilestones} · {progress}%</span>
            </div>
            {totalMilestones === 0 ? (
              <p className="text-xs text-text-muted italic">Add milestones below to track progress</p>
            ) : (
              <ProgressBar value={progress} color={goal.color} />
            )}
          </div>
        </div>
      )}

      {/* Milestones */}
      <Section title="Milestones" count={milestones.length}>
        <form onSubmit={handleAddMilestone} className="flex gap-2 mb-4">
          <input
            type="text"
            value={newMilestone}
            onChange={e => setNewMilestone(e.target.value)}
            placeholder="e.g. Build landing page"
            className="flex-1 bg-background border border-border rounded-md px-3 py-2 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <Button type="submit" size="sm" loading={addingMilestone} disabled={!newMilestone.trim()}>Add</Button>
        </form>

        {milestones.length === 0 ? (
          <p className="text-sm text-text-muted italic py-2">No milestones yet. Add one above to track progress.</p>
        ) : (
          <div className="space-y-1">
            {milestones.map(m => <MilestoneRow key={m.id} milestone={m} onToggle={handleToggleMilestone} onDelete={handleDeleteMilestone} />)}
          </div>
        )}
      </Section>

      {/* Habits */}
      <Section title="Daily Habits" count={habits.filter(h => h.active === 1).length}>
        <form onSubmit={handleAddHabit} className="flex gap-2 mb-4">
          <input
            type="text"
            value={newHabit}
            onChange={e => setNewHabit(e.target.value)}
            placeholder="e.g. Work on business for 1 hour"
            className="flex-1 bg-background border border-border rounded-md px-3 py-2 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <Button type="submit" size="sm" loading={addingHabit} disabled={!newHabit.trim()}>Add</Button>
        </form>

        {habits.length === 0 ? (
          <p className="text-sm text-text-muted italic py-2">No habits yet. Add one above to start tracking daily actions.</p>
        ) : (
          <div className="space-y-1">
            {habits.map(h => (
              <HabitRow
                key={h.id}
                habit={h}
                confirmingDelete={habitDeleteConfirm === h.id}
                onToggleActive={handleToggleHabitActive}
                onDeleteRequest={() => setHabitDeleteConfirm(h.id)}
                onDeleteConfirm={handleDeleteHabit}
                onDeleteCancel={() => setHabitDeleteConfirm(null)}
              />
            ))}
          </div>
        )}
      </Section>

      {/* Delete modal */}
      <Modal open={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Delete Goal">
        <p className="text-sm text-text-secondary mb-6">
          Delete <strong className="text-text-primary">{goal.name}</strong>? This will permanently delete all linked habits, milestones, and logs. This cannot be undone.
        </p>
        <div className="flex gap-3">
          <Button variant="danger" loading={deleteLoading} onClick={handleDelete}>Delete</Button>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>Cancel</Button>
        </div>
      </Modal>
    </div>
  )
}

function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-6">
      <h2 className="text-sm font-semibold text-text-primary mb-4">
        {title}
        <span className="ml-2 text-xs font-normal text-text-muted">({count})</span>
      </h2>
      {children}
    </div>
  )
}

function MilestoneRow({ milestone, onToggle, onDelete }: { milestone: Milestone; onToggle: (id: number) => void; onDelete: (id: number) => void }) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const done = !!milestone.completed_at

  return (
    <div className="flex items-center gap-3 group px-2 py-1.5 rounded-lg hover:bg-surface-2 transition-colors">
      <button
        onClick={() => onToggle(milestone.id)}
        aria-label={done ? 'Mark incomplete' : 'Mark complete'}
        className={clsx(
          'w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-all focus-visible:ring-2 focus-visible:ring-indigo-500',
          done ? 'bg-emerald-600 border-emerald-600' : 'border-border hover:border-indigo-500'
        )}
      >
        {done && (
          <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>
      <span className={clsx('text-sm flex-1', done ? 'line-through text-text-muted' : 'text-text-secondary')}>
        {milestone.name}
      </span>
      {confirmDelete ? (
        <div className="flex items-center gap-1.5">
          <button onClick={() => onDelete(milestone.id)} className="text-xs text-red-400 hover:text-red-300 font-medium">Confirm</button>
          <button onClick={() => setConfirmDelete(false)} className="text-xs text-text-muted hover:text-text-secondary">Cancel</button>
        </div>
      ) : (
        <button
          onClick={() => setConfirmDelete(true)}
          aria-label="Delete milestone"
          className="opacity-0 group-hover:opacity-100 transition-opacity text-text-muted hover:text-red-400"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  )
}

function HabitRow({ habit, confirmingDelete, onToggleActive, onDeleteRequest, onDeleteConfirm, onDeleteCancel }: {
  habit: Habit
  confirmingDelete: boolean
  onToggleActive: (id: number, current: number) => void
  onDeleteRequest: () => void
  onDeleteConfirm: (id: number) => void
  onDeleteCancel: () => void
}) {
  const active = habit.active === 1

  return (
    <div className={clsx('flex items-center gap-3 group px-3 py-2 rounded-lg transition-colors', active ? 'hover:bg-surface-2' : 'opacity-60 hover:bg-surface-2')}>
      <div className={clsx('w-1.5 h-1.5 rounded-full shrink-0', active ? 'bg-emerald-500' : 'bg-text-muted')} />
      <span className={clsx('text-sm flex-1', active ? 'text-text-secondary' : 'text-text-muted line-through')}>
        {habit.name}
      </span>
      {!active && <span className="text-xs text-text-muted">Inactive</span>}

      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onToggleActive(habit.id, habit.active)}
          aria-label={active ? 'Deactivate habit' : 'Reactivate habit'}
          className="text-xs text-text-muted hover:text-text-secondary"
        >
          {active ? 'Deactivate' : 'Activate'}
        </button>

        {confirmingDelete ? (
          <div className="flex items-center gap-1.5">
            <button onClick={() => onDeleteConfirm(habit.id)} className="text-xs text-red-400 hover:text-red-300 font-medium">Delete</button>
            <button onClick={onDeleteCancel} className="text-xs text-text-muted hover:text-text-secondary">Cancel</button>
          </div>
        ) : (
          <button onClick={onDeleteRequest} aria-label="Delete habit" className="text-text-muted hover:text-red-400">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
