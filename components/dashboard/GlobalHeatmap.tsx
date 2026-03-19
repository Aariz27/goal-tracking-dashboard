'use client'

interface GlobalHeatmapProps {
  data: { date: string; count: number; total: number }[]
}

function getMonthLabels(data: { date: string }[]) {
  const labels: { label: string; index: number }[] = []
  let lastMonth = ''
  data.forEach(({ date }, i) => {
    const month = new Date(date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short' })
    if (month !== lastMonth) {
      labels.push({ label: month, index: i })
      lastMonth = month
    }
  })
  return labels
}

export function GlobalHeatmap({ data }: GlobalHeatmapProps) {
  const monthLabels = getMonthLabels(data)

  return (
    <div className="space-y-2">
      {/* Month labels */}
      <div className="relative h-4 flex items-end">
        {monthLabels.map(({ label, index }) => (
          <span
            key={label + index}
            className="absolute text-[10px] text-text-muted"
            style={{ left: `${(index / data.length) * 100}%` }}
          >
            {label}
          </span>
        ))}
      </div>

      {/* Cells */}
      <div className="flex gap-[3px] flex-wrap">
        {data.map(({ date, count, total }) => {
          const intensity = total === 0 ? 0 : count / total
          let bg = '#1c1c1e'
          if (intensity > 0) {
            const alpha = 0.2 + intensity * 0.8
            bg = `rgba(99, 102, 241, ${alpha})`
          }
          return (
            <div
              key={date}
              title={`${date}: ${count}/${total} habits completed`}
              className="w-3 h-3 rounded-[2px]"
              style={{ backgroundColor: bg }}
            />
          )
        })}
      </div>

      <div className="flex items-center gap-1.5 pt-1">
        <span className="text-[10px] text-text-muted">Less</span>
        {[0, 0.25, 0.5, 0.75, 1].map(v => (
          <div
            key={v}
            className="w-3 h-3 rounded-[2px]"
            style={{ backgroundColor: v === 0 ? '#1c1c1e' : `rgba(99, 102, 241, ${0.2 + v * 0.8})` }}
          />
        ))}
        <span className="text-[10px] text-text-muted">More</span>
      </div>
    </div>
  )
}
