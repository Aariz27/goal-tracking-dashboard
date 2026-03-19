import { NextRequest, NextResponse } from 'next/server'
import { toggleMilestone, deleteMilestone } from '@/lib/queries/milestones'

export async function PATCH(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const milestone = toggleMilestone(Number(id))
    return NextResponse.json(milestone)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to update milestone' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    deleteMilestone(Number(id))
    return NextResponse.json({ success: true })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to delete milestone' }, { status: 500 })
  }
}
