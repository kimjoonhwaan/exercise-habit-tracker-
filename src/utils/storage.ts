import type { Exercise, Records } from '../types'

const KEY = 'exercise-habit-tracker:v1'

export function loadState(): { exercises: Exercise[]; records: Records } | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch (e) {
    return null
  }
}

export function saveState(payload: { exercises: Exercise[]; records: Records }) {
  try {
    localStorage.setItem(KEY, JSON.stringify(payload))
  } catch (e) {
    // ignore
  }
}

// Basic shape validation to avoid broken imports
export function isValidState(data: any): data is { exercises: Exercise[]; records: Records } {
  if (!data || typeof data !== 'object') return false
  const { exercises, records } = data as any
  if (!Array.isArray(exercises) || typeof records !== 'object') return false
  for (const ex of exercises) {
    if (!ex || typeof ex !== 'object') return false
    if (typeof ex.id !== 'string') return false
    if (typeof ex.name !== 'string') return false
    if (typeof ex.color !== 'string') return false
    if (typeof ex.duration !== 'number') return false
    if (typeof ex.startDate !== 'string') return false
  }
  return true
}

export function exportStateToFile(filename = 'exercise-habits.json') {
  try {
    const raw = localStorage.getItem(KEY) ?? JSON.stringify({ exercises: [], records: {} })
    const blob = new Blob([raw], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  } catch (e) {
    // no-op
  }
}

export async function importStateFromFile(file: File): Promise<{ exercises: Exercise[]; records: Records } | null> {
  const text = await file.text()
  try {
    const data = JSON.parse(text)
    if (!isValidState(data)) return null
    saveState(data)
    return data
  } catch (e) {
    return null
  }
}
