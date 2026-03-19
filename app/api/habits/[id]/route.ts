import { NextRequest, NextResponse } from 'next/server'
import { setHabitActive, deleteHabit } from '@/lib/queries/habits'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const habit = setHabitActive(Number(id), body.active)
    return NextResponse.json(habit)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to update habit' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    deleteHabit(Number(id))
    return NextResponse.json({ success: true })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to delete habit' }, { status: 500 })
  }
}
