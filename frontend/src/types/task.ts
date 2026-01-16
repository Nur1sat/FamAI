// Task types (Boss Mode)

export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'overdue'
export type EditableTaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high' | 'sos'

export interface WorkLog {
  id: string
  content: string
  duration_minutes: number
  timestamp: string
}

export interface WorkLogInput {
  content: string
  duration_minutes: number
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
  tags?: string[]
  created_at: string
  updated_at: string
}

export interface TaskCreate {
  title: string
  description?: string
  assignee_id?: string
  deadline?: string
  due_date?: string
  priority?: TaskPriority
  status?: EditableTaskStatus
  result_format?: string
  tags?: string[]
  notifications?: {
    reminder?: boolean
    deadline?: boolean
  }
}

export interface TaskUpdate extends Partial<TaskCreate> {
  // Inherits status?: EditableTaskStatus from TaskCreate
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
