import React from 'react'
import { CheckCircle2, Circle } from 'lucide-react'
import { differenceInCalendarDays, format } from 'date-fns'
import { ProgressBar } from './ProgressBar'
import type { Exercise, Records } from '../types'

export function Dashboard({
  exercises,
  records,
  todayStr,
  onToggleToday,
}: {
  exercises: Exercise[]
  records: Records
  todayStr: string
  onToggleToday: (id: string) => void
}) {
  const today = new Date()
  const todays = exercises.filter((ex) => {
    const start = new Date(ex.startDate)
    const d = differenceInCalendarDays(today, start)
    return d >= 0 && d < ex.duration
  })

  const doneMap = records[todayStr] || {}

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {todays.map((ex) => {
          const start = new Date(ex.startDate)
          const dayIdx = differenceInCalendarDays(today, start) + 1
          const progress = Math.min(100, Math.round((dayIdx / ex.duration) * 100))
          const completed = !!doneMap[ex.id]
          return (
            <button
              key={ex.id}
              onClick={() => onToggleToday(ex.id)}
              className={`group rounded-xl border border-white/10 p-4 text-left transition-colors ${
                completed ? 'bg-emerald-500/15' : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: ex.color }} />
                  <h3 className="font-semibold">{ex.name}</h3>
                </div>
                {completed ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-400 group-hover:text-slate-200" />
                )}
              </div>
              <div className="mt-3 text-xs text-slate-400">
                시작: {format(start, 'yyyy-MM-dd')} · 기간: {ex.duration}일 · 진행: {dayIdx}/{ex.duration}
              </div>
              <div className="mt-3">
                <ProgressBar value={progress} color={ex.color} completed={completed} />
              </div>
            </button>
          )
        })}
      </div>
      {todays.length === 0 && (
        <div className="rounded-lg border border-white/10 bg-white/5 p-6 text-center text-sm text-slate-300">
          오늘 예정된 운동이 없습니다. 운동을 추가하거나 시작일을 확인하세요.
        </div>
      )}
    </div>
  )
}
