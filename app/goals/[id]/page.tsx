import { notFound } from 'next/navigation'
import { getGoalWithStats } from '@/lib/queries/goals'
import { GoalDetail } from '@/components/goals/GoalDetail'

export const dynamic = 'force-dynamic'

export default async function GoalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const goal = getGoalWithStats(Number(id))
  if (!goal) notFound()
  return <GoalDetail goal={goal} />
}
