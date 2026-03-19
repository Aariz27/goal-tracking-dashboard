/** Returns today's date as YYYY-MM-DD in local timezone */
export function todayLocal(): string {
  const d = new Date()
  return formatDate(d)
}

/** Returns the most recent Monday as YYYY-MM-DD */
export function currentWeekStart(): string {
  const d = new Date()
  const day = d.getDay() // 0 = Sunday
  const diff = day === 0 ? -6 : 1 - day // adjust to Monday
  d.setDate(d.getDate() + diff)
  return formatDate(d)
}

/** Formats a Date to YYYY-MM-DD in local timezone */
export function formatDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Returns an array of YYYY-MM-DD strings for the last N days (ending today) */
export function lastNDays(n: number): string[] {
  const days: string[] = []
  const d = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const date = new Date(d)
    date.setDate(d.getDate() - i)
    days.push(formatDate(date))
  }
  return days
}

/** Adds N days to a YYYY-MM-DD string */
export function addDays(dateStr: string, n: number): string {
  const d = new Date(dateStr + 'T00:00:00')
  d.setDate(d.getDate() + n)
  return formatDate(d)
}

/** Returns the Sunday of the week given a Monday */
export function weekEnd(weekStart: string): string {
  return addDays(weekStart, 6)
}

/** Formats a YYYY-MM-DD to a human-readable string like "Feb 24" */
export function formatShort(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
