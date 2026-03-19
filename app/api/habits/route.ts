import { NextRequest, NextResponse } from 'next/server'
import { getTodayHabits, createHabit } from '@/lib/queries/habits'

export async function GET() {
  try {
    const habits = getTodayHabits()
    return NextResponse.json(habits)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to fetch habits' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    if (!body.goal_id || !body.name?.trim()) {
      return NextResponse.json({ error: 'goal_id and name are required' }, { status: 400 })
    }
    const habit = createHabit({ goal_id: body.goal_id, name: body.name.trim() })
    return NextResponse.json(habit, { status: 201 })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to create habit' }, { status: 500 })
  }
}
