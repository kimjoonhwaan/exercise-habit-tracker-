import type { Exercise, Records } from '../types'
import { format } from 'date-fns'

export function createInitialData(): { exercises: Exercise[]; records: Records } {
  const today = format(new Date(), 'yyyy-MM-dd')
  const exercises: Exercise[] = [
    { id: 'pushup', name: '푸시업', color: '#3b82f6', duration: 30, startDate: today },
    { id: 'running', name: '런닝', color: '#ef4444', duration: 40, startDate: today },
  ]
  const records: Records = {}
  return { exercises, records }
}
