import { NextRequest, NextResponse } from 'next/server'
import { getAllGoals, createGoal } from '@/lib/queries/goals'

export async function GET() {
  try {
    const goals = getAllGoals()
    return NextResponse.json(goals)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to fetch goals' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    if (!body.name?.trim()) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }
    const goal = createGoal({
      name: body.name.trim(),
      description: body.description?.trim() || undefined,
      target_metric: body.target_metric?.trim() || undefined,
      target_date: body.target_date || undefined,
      color: body.color || undefined,
    })
    return NextResponse.json(goal, { status: 201 })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to create goal' }, { status: 500 })
  }
}
