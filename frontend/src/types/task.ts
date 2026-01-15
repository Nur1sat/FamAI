// Task types (Boss Mode)

export type TaskStatus = 'new' | 'in_progress' | 'done' | 'overdue'
export type TaskPriority = 'low' | 'medium' | 'high' | 'sos'

export interface WorkLog {
  id: string
  content: string
  duration_minutes: number
  timestamp: string
}

export interface TaskSource {
  type: 'text' | 'voice'
  original_text?: string
}

export interface TaskNotifications {
  accepted: boolean
  accepted_at?: string
  reminder_sent: boolean
}

export interface Task {
  id: string
  user_id: string
  assignee_id: string
  creator_id: string
  title: string
  description?: string
  status: TaskStatus
  priority: TaskPriority
  deadline: string
  result_format?: string
  source?: TaskSource
  work_logs: WorkLog[]
  notifications: TaskNotifications
  created_at: string
  updated_at: string
}

export interface TaskCreate {
  title: string
  description?: string
  assignee_id: string
  deadline: string
  priority?: TaskPriority
  result_format?: string
}

export interface TaskUpdate extends Partial<TaskCreate> {
  status?: TaskStatus
}

// For task card display
export interface TaskCardData {
  id: string
  title: string
  status: TaskStatus
  priority: TaskPriority
  deadline: string
  assignee: {
    id: string
    name: string
    avatar_url?: string
  }
  progress_percent?: number
}
