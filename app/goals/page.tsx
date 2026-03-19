import { getAllGoals } from '@/lib/queries/goals'
import { GoalsList } from '@/components/goals/GoalsList'

export const dynamic = 'force-dynamic'

export default function GoalsPage() {
  const goals = getAllGoals()
  return <GoalsList initialGoals={goals} />
}
