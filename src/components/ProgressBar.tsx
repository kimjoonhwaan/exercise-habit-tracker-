import React from 'react'

export function ProgressBar({ value, color, completed }: { value: number; color: string; completed?: boolean }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-700/60">
      <div
        className={`h-full transition-all ${completed ? 'shadow-[0_0_12px_var(--c)]' : ''}`}
        style={{ width: `${value}%`, backgroundColor: color, // @ts-ignore
         ['--c' as any]: color }}
      />
    </div>
  )
}
