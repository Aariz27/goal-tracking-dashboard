import { NextRequest, NextResponse } from 'next/server'
import { getWeeklyReviewsForCurrentWeek, upsertWeeklyReviews } from '@/lib/queries/weekly-reviews'

export async function GET() {
  try {
    const reviews = getWeeklyReviewsForCurrentWeek()
    return NextResponse.json(reviews)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    if (!Array.isArray(body.reviews)) {
      return NextResponse.json({ error: 'reviews array required' }, { status: 400 })
    }
    upsertWeeklyReviews(body.reviews)
    return NextResponse.json({ success: true })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to save reviews' }, { status: 500 })
  }
}
