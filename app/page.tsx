import Link from 'next/link'
import { getActiveGoalsWithStats, getGlobalHeatmap90 } from '@/lib/queries/goals'
import { GoalCard } from '@/components/dashboard/GoalCard'
import { GlobalHeatmap } from '@/components/dashboard/GlobalHeatmap'
import { currentWeekStart, weekEnd, formatShort } from '@/lib/dates'

export const dynamic = 'force-dynamic'

export default function DashboardPage() {
  const goals = getActiveGoalsWithStats()
  const heatmap90 = getGlobalHeatmap90()
  const weekStart = currentWeekStart()
  const weekEndDate = weekEnd(weekStart)

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
          <p className="text-sm text-text-muted mt-1">
            Week of {formatShort(weekStart)} – {formatShort(weekEndDate)}
          </p>
        </div>
        <Link
          href="/goals"
          className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1.5"
        >
          Manage goals
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>

      {/* Goal Cards */}
      {goals.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-14 h-14 rounded-full bg-indigo-600/10 flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-text-primary mb-2">No active goals yet</h2>
          <p className="text-text-muted text-sm mb-6">Create your first goal to start tracking progress.</p>
          <Link
            href="/goals"
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Create your first goal →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {goals.map(goal => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </div>
      )}

      {/* Global Heatmap */}
      {goals.length > 0 && (
        <div className="bg-surface border border-border rounded-xl p-6">
          <h2 className="text-sm font-semibold text-text-primary mb-1">Overall Activity</h2>
          <p className="text-xs text-text-muted mb-5">Last 90 days — all habits across all goals</p>
          <GlobalHeatmap data={heatmap90} />
        </div>
      )}
    </div>
  )
}
