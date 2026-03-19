'use client'

import { useEffect, useState } from 'react'

interface ProgressBarProps {
  value: number // 0–100
  color?: string
  className?: string
}

export function ProgressBar({ value, color = '#6366f1', className = '' }: ProgressBarProps) {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const timeout = setTimeout(() => setWidth(value), 50)
    return () => clearTimeout(timeout)
  }, [value])

  return (
    <div className={`h-1.5 rounded-full bg-[#27272a] overflow-hidden ${className}`}>
      <div
        className="h-full rounded-full transition-all duration-700 ease-out"
        style={{ width: `${width}%`, backgroundColor: color }}
      />
    </div>
  )
}
