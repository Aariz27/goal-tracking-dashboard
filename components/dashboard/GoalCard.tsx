import Link from 'next/link'
import { GoalWithStats } from '@/lib/types'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { MiniHeatmap } from './MiniHeatmap'
import { formatShort } from '@/lib/dates'

export function GoalCard({ goal }: { goal: GoalWithStats }) {
  const totalMilestones = goal.milestones.length
  const activeHabits = goal.habits.filter(h => h.active === 1).length

  return (
    <Link
      href={`/goals/${goal.id}`}
      className="block bg-surface border border-border rounded-xl p-5 hover:border-[#3f3f46] transition-all hover:shadow-lg hover:shadow-black/20 group"
      style={{ borderLeftColor: goal.color, borderLeftWidth: 3 }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-text-primary group-hover:text-white transition-colors truncate">
            {goal.name}
          </h3>
          {goal.target_metric && (
            <p className="text-xs text-text-muted mt-0.5 truncate">{goal.target_metric}</p>
          )}
        </div>
        <div className="text-right shrink-0">
          {goal.target_date && (
            <span className="text-xs text-text-muted">{formatShort(goal.target_date)}</span>
          )}
        </div>
      </div>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-[11px] text-text-muted">Progress</span>
          <span className="text-[11px] font-medium text-text-secondary">{goal.progress}%</span>
        </div>
        {totalMilestones === 0 ? (
          <p className="text-[11px] text-text-muted italic">Add milestones to track progress</p>
        ) : (
          <ProgressBar value={goal.progress} color={goal.color} />
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-surface-2 rounded-lg px-3 py-2">
          <p className="text-[10px] text-text-muted mb-0.5">Streak</p>
          <p className="text-sm font-semibold text-text-primary">
            {goal.streak} <span className="text-xs font-normal text-text-muted">day{goal.streak !== 1 ? 's' : ''}</span>
          </p>
        </div>
        <div className="bg-surface-2 rounded-lg px-3 py-2">
          <p className="text-[10px] text-text-muted mb-0.5">30-day</p>
          <p className="text-sm font-semibold text-text-primary">
            {goal.consistency30}% <span className="text-xs font-normal text-text-muted">consistent</span>
          </p>
        </div>
      </div>

      {/* Heatmap */}
      {activeHabits > 0 ? (
        <MiniHeatmap data={goal.heatmap30} color={goal.color} />
      ) : (
        <p className="text-[11px] text-text-muted italic">No active habits linked</p>
      )}
    </Link>
  )
}
