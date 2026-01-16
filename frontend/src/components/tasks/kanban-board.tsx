'use client'

import * as React from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable'
import { KanbanColumn } from './kanban-column'
import { TaskCardOverlay } from './task-card'
import type { Task, EditableTaskStatus } from '@/types'

const STATUSES: EditableTaskStatus[] = ['todo', 'in_progress', 'done']

interface KanbanBoardProps {
  tasks: Task[]
  onTasksChange: (tasks: Task[]) => void
  onTaskClick?: (task: Task) => void
  onTaskEdit?: (task: Task) => void
  onTaskDelete?: (task: Task) => void
  onAddTask?: (status: EditableTaskStatus) => void
  className?: string
}

export function KanbanBoard({
  tasks,
  onTasksChange,
  onTaskClick,
  onTaskEdit,
  onTaskDelete,
  onAddTask,
  className,
}: KanbanBoardProps) {
  const [activeTask, setActiveTask] = React.useState<Task | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const getTasksByStatus = (status: EditableTaskStatus) =>
    tasks.filter((task) => task.status === status)

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    const task = tasks.find((t) => t.id === active.id)
    if (task) {
      setActiveTask(task)
    }
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    const activeTask = tasks.find((t) => t.id === activeId)
    if (!activeTask) return

    // Check if dropping over a column
    if (STATUSES.includes(overId as EditableTaskStatus)) {
      const newStatus = overId as EditableTaskStatus
      if (activeTask.status !== newStatus) {
        const updatedTasks = tasks.map((t) =>
          t.id === activeId ? { ...t, status: newStatus } : t
        )
        onTasksChange(updatedTasks)
      }
      return
    }

    // Dropping over another task
    const overTask = tasks.find((t) => t.id === overId)
    if (!overTask) return

    if (activeTask.status !== overTask.status) {
      // Move to different column
      const updatedTasks = tasks.map((t) =>
        t.id === activeId ? { ...t, status: overTask.status } : t
      )
      onTasksChange(updatedTasks)
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveTask(null)

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    if (activeId === overId) return

    const activeTask = tasks.find((t) => t.id === activeId)
    const overTask = tasks.find((t) => t.id === overId)

    if (!activeTask) return

    // Reorder within same column
    if (overTask && activeTask.status === overTask.status) {
      const columnTasks = tasks.filter((t) => t.status === activeTask.status)
      const activeIndex = columnTasks.findIndex((t) => t.id === activeId)
      const overIndex = columnTasks.findIndex((t) => t.id === overId)

      if (activeIndex !== overIndex) {
        const reorderedColumn = arrayMove(columnTasks, activeIndex, overIndex)
        const otherTasks = tasks.filter((t) => t.status !== activeTask.status)
        onTasksChange([...otherTasks, ...reorderedColumn])
      }
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className={className}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tasks={getTasksByStatus(status)}
              onTaskClick={onTaskClick}
              onTaskEdit={onTaskEdit}
              onTaskDelete={onTaskDelete}
              onAddTask={onAddTask}
            />
          ))}
        </div>
      </div>

      <DragOverlay>
        {activeTask ? <TaskCardOverlay task={activeTask} /> : null}
      </DragOverlay>
    </DndContext>
  )
}
