'use client'

import { HeatmapDay } from '@/lib/types'

interface MiniHeatmapProps {
  data: HeatmapDay[]
  color: string
}

function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) }
    : { r: 99, g: 102, b: 241 }
}

export function MiniHeatmap({ data, color }: MiniHeatmapProps) {
  const { r, g, b } = hexToRgb(color)

  return (
    <div className="flex gap-[3px] flex-wrap">
      {data.map(({ date, count, total }) => {
        const intensity = total === 0 ? 0 : count / total
        const bg = intensity === 0
          ? '#1c1c1e'
          : `rgba(${r}, ${g}, ${b}, ${0.2 + intensity * 0.8})`

        return (
          <div
            key={date}
            title={`${date}: ${count}/${total} habits`}
            className="w-3 h-3 rounded-[2px] transition-colors"
            style={{ backgroundColor: bg }}
          />
        )
      })}
    </div>
  )
}
