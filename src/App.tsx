import React, { useMemo, useRef, useState } from 'react'
import { Calendar, ClipboardList, Dumbbell, Download, Upload } from 'lucide-react'
import { format } from 'date-fns'
import { Dashboard } from './components/Dashboard'
import { CalendarView } from './components/CalendarView'
import { ExerciseManager } from './components/ExerciseManager'
import { loadState, saveState, exportStateToFile, importStateFromFile } from './utils/storage'
import { createInitialData } from './data/initial'
import type { Exercise, Records, TabKey } from './types'

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: 'dashboard', label: '대시보드', icon: <ClipboardList className="h-5 w-5" /> },
  { key: 'calendar', label: '달력', icon: <Calendar className="h-5 w-5" /> },
  { key: 'manage', label: '운동관리', icon: <Dumbbell className="h-5 w-5" /> },
]

export default function App() {
  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const persisted = loadState()
  const [exercises, setExercises] = useState<Exercise[]>(persisted?.exercises ?? createInitialData().exercises)
  const [records, setRecords] = useState<Records>(persisted?.records ?? createInitialData().records)
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard')

  React.useEffect(() => {
    saveState({ exercises, records })
  }, [exercises, records])

  const todayExercises = useMemo(() => {
    const today = new Date()
    return exercises.filter((ex) => {
      const start = new Date(ex.startDate)
      const dayIdx = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
      return dayIdx >= 0 && dayIdx < ex.duration
    })
  }, [exercises])

  const todayStats = useMemo(() => {
    const doneMap = records[todayStr] || {}
    const total = todayExercises.length
    const completed = todayExercises.filter((e) => doneMap[e.id])?.length || 0
    return { total, completed, remaining: total - completed }
  }, [records, todayExercises, todayStr])

  const toggleToday = (exerciseId: string) => {
    setRecords((prev) => {
      const dayMap = { ...(prev[todayStr] || {}) }
      dayMap[exerciseId] = !dayMap[exerciseId]
      return { ...prev, [todayStr]: dayMap }
    })
  }

  const upsertExercise = (ex: Exercise) => {
    setExercises((prev) => {
      const idx = prev.findIndex((p) => p.id === ex.id)
      if (idx === -1) return [...prev, ex]
      const next = [...prev]
      next[idx] = ex
      return next
    })
  }

  const deleteExercise = (id: string) => {
    setExercises((prev) => prev.filter((e) => e.id !== id))
    // optionally remove from records across days
  }

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const onClickImport = () => {
    fileInputRef.current?.click()
  }

  const onFileSelected: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const data = await importStateFromFile(file)
    if (data) {
      setExercises(data.exercises)
      setRecords(data.records)
    }
    // reset input to allow re-selection of same file later
    e.currentTarget.value = ''
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      <header className="sticky top-0 z-10 backdrop-blur supports-[backdrop-filter]:bg-white/5 border-b border-white/10">
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center gap-3">
          <Dumbbell className="h-6 w-6 text-indigo-400" />
          <h1 className="text-lg font-semibold tracking-tight">운동 습관 트래커</h1>
          <div className="ml-auto flex items-center gap-2">
            <button className="btn-secondary inline-flex items-center gap-2" onClick={() => exportStateToFile()}>
              <Download className="h-4 w-4" /> 내보내기
            </button>
            <button className="btn-secondary inline-flex items-center gap-2" onClick={onClickImport}>
              <Upload className="h-4 w-4" /> 가져오기
            </button>
            <input ref={fileInputRef} type="file" accept="application/json" className="hidden" onChange={onFileSelected} />
          </div>
        </div>
        <nav className="mx-auto max-w-5xl px-2 pb-2">
          <div className="grid grid-cols-3 gap-2">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`group inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm transition-all border border-white/10 ${
                  activeTab === t.key
                    ? 'bg-indigo-500/20 text-white shadow-inner shadow-indigo-500/20'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {activeTab === 'dashboard' && (
          <Dashboard
            exercises={exercises}
            records={records}
            onToggleToday={toggleToday}
            todayStr={todayStr}
          />
        )}
        {activeTab === 'calendar' && (
          <CalendarView exercises={exercises} records={records} />
        )}
        {activeTab === 'manage' && (
          <ExerciseManager
            exercises={exercises}
            onUpsert={upsertExercise}
            onDelete={deleteExercise}
          />
        )}
      </main>

      <footer className="mx-auto max-w-5xl px-4 pb-8 text-center text-xs text-slate-400">
        오늘: {format(new Date(), 'yyyy-MM-dd')} — 완료 {todayStats.completed}/{todayStats.total} (남음 {todayStats.remaining})
      </footer>
    </div>
  )
}
