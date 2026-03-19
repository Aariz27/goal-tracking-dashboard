'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'

const COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e',
  '#f97316', '#eab308', '#22c55e', '#14b8a6', '#3b82f6',
]

interface GoalFormProps {
  initialValues?: {
    name?: string
    description?: string
    target_metric?: string
    target_date?: string
    color?: string
  }
  onSubmit: (data: Record<string, string>) => Promise<void>
  onCancel: () => void
  submitLabel?: string
}

export function GoalForm({ initialValues = {}, onSubmit, onCancel, submitLabel = 'Save' }: GoalFormProps) {
  const [name, setName] = useState(initialValues.name ?? '')
  const [description, setDescription] = useState(initialValues.description ?? '')
  const [targetMetric, setTargetMetric] = useState(initialValues.target_metric ?? '')
  const [targetDate, setTargetDate] = useState(initialValues.target_date ?? '')
  const [color, setColor] = useState(initialValues.color ?? '#6366f1')
  const [loading, setLoading] = useState(false)
  const [nameError, setNameError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) { setNameError('Name is required'); return }
    setNameError('')
    setLoading(true)
    await onSubmit({ name, description, target_metric: targetMetric, target_date: targetDate, color })
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Name */}
      <div>
        <label className="block text-xs font-medium text-text-secondary mb-1.5">
          Goal Name <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={name}
          onChange={e => { setName(e.target.value); if (e.target.value) setNameError('') }}
          placeholder="e.g. Launch my business"
          className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        {nameError && <p className="text-xs text-red-400 mt-1">{nameError}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-medium text-text-secondary mb-1.5">Description</label>
        <input
          type="text"
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Brief description of this goal"
          className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Target metric + date */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1.5">Target Metric</label>
          <input
            type="text"
            value={targetMetric}
            onChange={e => setTargetMetric(e.target.value)}
            placeholder="e.g. $10k MRR, 185 lbs"
            className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1.5">Target Date</label>
          <input
            type="date"
            value={targetDate}
            onChange={e => setTargetDate(e.target.value)}
            className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Color */}
      <div>
        <label className="block text-xs font-medium text-text-secondary mb-2">Color</label>
        <div className="flex gap-2 flex-wrap">
          {COLORS.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={`Select color ${c}`}
              className="w-6 h-6 rounded-full transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              style={{
                backgroundColor: c,
                outline: color === c ? `2px solid ${c}` : 'none',
                outlineOffset: 2,
              }}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading} disabled={!name.trim()}>
          {submitLabel}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
