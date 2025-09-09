import React, { useMemo, useState } from 'react'
import { Plus, Trash2, Save, Pencil } from 'lucide-react'
import type { Exercise } from '../types'
import { format } from 'date-fns'

function genId() {
  return Math.random().toString(36).slice(2, 9)
}

export function ExerciseManager({
  exercises,
  onUpsert,
  onDelete,
}: {
  exercises: Exercise[]
  onUpsert: (ex: Exercise) => void
  onDelete: (id: string) => void
}) {
  const [draft, setDraft] = useState<Exercise>({ id: '', name: '', color: '#60a5fa', duration: 30, startDate: format(new Date(), 'yyyy-MM-dd') })
  const [editingId, setEditingId] = useState<string | null>(null)

  const sorted = useMemo(() => exercises.slice().sort((a, b) => a.name.localeCompare(b.name)), [exercises])

  const submitNew = () => {
    if (!draft.name.trim()) return
    const ex: Exercise = { ...draft, id: genId() }
    onUpsert(ex)
    setDraft({ id: '', name: '', color: '#60a5fa', duration: 30, startDate: format(new Date(), 'yyyy-MM-dd') })
  }

  const startEdit = (ex: Exercise) => {
    setEditingId(ex.id)
  }

  const saveEdit = (ex: Exercise) => {
    onUpsert(ex)
    setEditingId(null)
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-white/10 bg-white/5 p-4">
        <h3 className="mb-3 font-semibold">새 운동 추가</h3>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <input className="input" placeholder="이름" value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} />
          <input className="input" type="color" value={draft.color} onChange={(e) => setDraft((d) => ({ ...d, color: e.target.value }))} />
          <input className="input" type="number" min={1} placeholder="기간(일)" value={draft.duration} onChange={(e) => setDraft((d) => ({ ...d, duration: parseInt(e.target.value || '0', 10) }))} />
          <input className="input" type="date" value={draft.startDate} onChange={(e) => setDraft((d) => ({ ...d, startDate: e.target.value }))} />
          <button onClick={submitNew} className="btn-primary inline-flex items-center justify-center gap-2">
            <Plus className="h-4 w-4" /> 추가
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {sorted.map((ex) => {
          const editable = editingId === ex.id
          return (
            <div key={ex.id} className="rounded-lg border border-white/10 bg-white/5 p-3">
              <div className="grid grid-cols-1 sm:grid-cols-6 gap-2 items-center">
                {editable ? (
                  <>
                    <input className="input" defaultValue={ex.name} onChange={(e) => (ex.name = e.target.value)} />
                    <input className="input" type="color" defaultValue={ex.color} onChange={(e) => (ex.color = e.target.value)} />
                    <input className="input" type="number" min={1} defaultValue={ex.duration} onChange={(e) => (ex.duration = parseInt(e.target.value || '0', 10))} />
                    <input className="input" type="date" defaultValue={ex.startDate} onChange={(e) => (ex.startDate = e.target.value)} />
                    <button className="btn-primary inline-flex items-center justify-center gap-2" onClick={() => saveEdit({ ...ex })}>
                      <Save className="h-4 w-4" /> 저장
                    </button>
                    <button className="btn-danger inline-flex items-center justify-center gap-2" onClick={() => setEditingId(null)}>
                      취소
                    </button>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: ex.color }} />
                      <div className="font-medium">{ex.name}</div>
                    </div>
                    <div className="text-sm text-slate-300">기간: {ex.duration}일</div>
                    <div className="text-sm text-slate-300">시작: {ex.startDate}</div>
                    <button className="btn-secondary inline-flex items-center justify-center gap-2" onClick={() => startEdit(ex)}>
                      <Pencil className="h-4 w-4" /> 수정
                    </button>
                    <button className="btn-danger inline-flex items-center justify-center gap-2" onClick={() => onDelete(ex.id)}>
                      <Trash2 className="h-4 w-4" /> 삭제
                    </button>
                    <div />
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
