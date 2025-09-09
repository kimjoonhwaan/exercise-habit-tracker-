export type Exercise = {
  id: string
  name: string
  color: string
  duration: number
  startDate: string // yyyy-MM-dd
}

export type Records = {
  [date: string]: {
    [exerciseId: string]: boolean
  }
}

export type TabKey = 'dashboard' | 'calendar' | 'manage'
