import { getTodayHabits } from '@/lib/queries/habits'
import { HabitChecklist } from '@/components/habits/HabitChecklist'
import { todayLocal } from '@/lib/dates'

export const dynamic = 'force-dynamic'

export default function HabitsPage() {
  const habits = getTodayHabits()
  const today = todayLocal()

  const formatted = new Date(today + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric'
  })

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Today's Habits</h1>
        <p className="text-sm text-text-muted mt-1">{formatted}</p>
      </div>
      <HabitChecklist initialHabits={habits} />
    </div>
  )
}
