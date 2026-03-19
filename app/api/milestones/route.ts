import { NextRequest, NextResponse } from 'next/server'
import { createMilestone } from '@/lib/queries/milestones'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    if (!body.goal_id || !body.name?.trim()) {
      return NextResponse.json({ error: 'goal_id and name are required' }, { status: 400 })
    }
    const milestone = createMilestone({
      goal_id: body.goal_id,
      name: body.name.trim(),
      target_date: body.target_date || undefined,
    })
    return NextResponse.json(milestone, { status: 201 })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to create milestone' }, { status: 500 })
  }
}
