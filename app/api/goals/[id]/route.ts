import { NextRequest, NextResponse } from 'next/server'
import { getGoalById, updateGoal, deleteGoal, getGoalWithStats } from '@/lib/queries/goals'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const goal = getGoalWithStats(Number(id))
    if (!goal) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(goal)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to fetch goal' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const existing = getGoalById(Number(id))
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const updated = updateGoal(Number(id), {
      name: body.name?.trim() || undefined,
      description: body.description !== undefined ? (body.description?.trim() || '') : undefined,
      target_metric: body.target_metric !== undefined ? (body.target_metric?.trim() || '') : undefined,
      target_date: body.target_date !== undefined ? (body.target_date || '') : undefined,
      color: body.color || undefined,
      status: body.status || undefined,
    })
    return NextResponse.json(updated)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to update goal' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const existing = getGoalById(Number(id))
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    deleteGoal(Number(id))
    return NextResponse.json({ success: true })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to delete goal' }, { status: 500 })
  }
}
