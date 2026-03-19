import { NextRequest, NextResponse } from 'next/server'
import { logHabit, unlogHabit } from '@/lib/queries/habit-logs'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    if (!body.habit_id) return NextResponse.json({ error: 'habit_id required' }, { status: 400 })
    logHabit(body.habit_id)
    return NextResponse.json({ success: true })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to log habit' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const habitId = searchParams.get('habit_id')
    if (!habitId) return NextResponse.json({ error: 'habit_id required' }, { status: 400 })
    unlogHabit(Number(habitId))
    return NextResponse.json({ success: true })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to unlog habit' }, { status: 500 })
  }
}
