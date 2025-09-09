import React from 'react'
import { addMonths, differenceInCalendarDays, eachDayOfInterval, endOfMonth, format, getDay, isSameDay, isSameMonth, startOfMonth, subMonths } from 'date-fns'
import { ChevronLeft, ChevronRight, Check } from 'lucide-react'
import type { Exercise, Records } from '../types'

export function CalendarView({ exercises, records }: { exercises: Exercise[]; records: Records }) {
  const [cursor, setCursor] = React.useState(new Date())

  const start = startOfMonth(cursor)
  const end = endOfMonth(cursor)
  const days = eachDayOfInterval({ start, end })
  const padStart = getDay(start)
  const padEnd = 6 - getDay(end)
  const paddedDays = [
    ...Array.from({ length: padStart }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() - (padStart - i))).map((d) => ({ d, outside: true })),
    ...days.map((d) => ({ d, outside: false })),
    ...Array.from({ length: padEnd }, (_, i) => new Date(end.getFullYear(), end.getMonth(), end.getDate() + (i + 1))).map((d) => ({ d, outside: true })),
  ]

  const today = new Date()
  const todayStr = format(today, 'yyyy-MM-dd')

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={() => setCursor((c) => subMonths(c, 1))} className="rounded-md border border-white/10 bg-white/5 p-2 hover:bg-white/10">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="text-sm font-semibold">
          {format(cursor, 'yyyy년 MM월')}
        </div>
        <button onClick={() => setCursor((c) => addMonths(c, 1))} className="rounded-md border border-white/10 bg-white/5 p-2 hover:bg-white/10">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2 text-center text-xs text-slate-400">
        {['일','월','화','수','목','금','토'].map((d) => (
          <div key={d} className="py-1">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {paddedDays.map(({ d, outside }, idx) => {
          const key = format(d, 'yyyy-MM-dd')
          const doneMap = records[key] || {}
          const isToday = isSameDay(d, today)
          const inMonth = isSameMonth(d, cursor)
          return (
            <div
              key={idx}
              className={`rounded-lg border p-2 text-xs transition ${
                isToday ? 'border-indigo-400 bg-indigo-500/10' : 'border-white/10 bg-white/5'
              } ${outside ? 'opacity-40' : ''}`}
            >
              <div className="flex items-center justify-between">
                <span className={`${inMonth ? 'text-white' : 'text-slate-400'}`}>{format(d, 'd')}</span>
                {key === todayStr && (
                  <span className="text-[10px] text-indigo-300">오늘</span>
                )}
              </div>

              <div className="mt-2 space-y-1">
                {exercises
                  .filter((ex) => {
                    const start = new Date(ex.startDate)
                    const dayIdx = differenceInCalendarDays(d, start)
                    return dayIdx >= 0 && dayIdx < ex.duration
                  })
                  .map((ex) => {
                    const done = !!doneMap[ex.id]
                    return (
                      <div key={ex.id} className="flex items-center gap-1">
                        <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: ex.color }} />
                        <span className="truncate" title={ex.name}>{ex.name}</span>
                        {done && <Check className="ml-auto h-3 w-3 text-emerald-400" />}
                      </div>
                    )
                  })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
