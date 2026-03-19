import { getActiveGoals } from '@/lib/queries/goals'
import { getWeeklyReviewsForCurrentWeek } from '@/lib/queries/weekly-reviews'
import { WeeklyReviewForm } from '@/components/review/WeeklyReviewForm'
import { currentWeekStart, weekEnd, formatShort } from '@/lib/dates'

export const dynamic = 'force-dynamic'

export default function ReviewPage() {
  const goals = getActiveGoals()
  const reviews = getWeeklyReviewsForCurrentWeek()
  const weekStart = currentWeekStart()
  const weekEndDate = weekEnd(weekStart)

  const reviewMap = Object.fromEntries(reviews.map(r => [r.goal_id, r.note ?? '']))

  const goalsWithNotes = goals.map(g => ({
    ...g,
    note: reviewMap[g.id] ?? '',
  }))

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Weekly Review</h1>
        <p className="text-sm text-text-muted mt-1">
          Week of {formatShort(weekStart)} – {formatShort(weekEndDate)}
        </p>
      </div>

      {goals.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-text-muted text-sm">No active goals to review.</p>
          <p className="text-text-muted text-sm">Create a goal to get started.</p>
        </div>
      ) : (
        <WeeklyReviewForm goals={goalsWithNotes} weekStart={weekStart} />
      )}
    </div>
  )
}
