"use client"

import { useState, useMemo } from "react"
import { Plus, Filter } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { KanbanBoard, CreateTaskDialog } from "@/components/tasks"
import { useTasks, useCreateTask, useUpdateTaskStatus, useDeleteTask } from "@/hooks/use-tasks"
import type { Task, TaskStatus, TaskPriority, TaskCreate, EditableTaskStatus } from "@/types"

export default function TasksPage() {
  const router = useRouter()
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all")
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">("all")
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [createDialogStatus, setCreateDialogStatus] = useState<EditableTaskStatus>("todo")

  const { tasks, isLoading } = useTasks()
  const createTask = useCreateTask()
  const updateTaskStatus = useUpdateTaskStatus()
  const deleteTask = useDeleteTask()

  // Фильтрация задач
  const filteredTasks = useMemo(() => {
    let filtered = tasks

    if (statusFilter !== "all") {
      filtered = filtered.filter((task) => task.status === statusFilter)
    }

    if (priorityFilter !== "all") {
      filtered = filtered.filter((task) => task.priority === priorityFilter)
    }

    return filtered
  }, [tasks, statusFilter, priorityFilter])

  const handleCreateTask = (data: TaskCreate) => {
    createTask.mutate(data)
    setCreateDialogOpen(false)
  }

  const handleTasksChange = (updatedTasks: Task[]) => {
    // Обновляем статусы задач при drag & drop
    updatedTasks.forEach((task) => {
      const originalTask = tasks.find((t) => t.id === task.id)
      if (originalTask && originalTask.status !== task.status) {
        updateTaskStatus.mutate({ taskId: task.id, status: task.status })
      }
    })
  }

  const handleTaskClick = (task: Task) => {
    router.push(`/tasks/${task.id}`)
  }

  const handleTaskEdit = (task: Task) => {
    router.push(`/tasks/${task.id}?edit=true`)
  }

  const handleTaskDelete = (task: Task) => {
    if (confirm(`Удалить задачу "${task.title}"?`)) {
      deleteTask.mutate(task.id)
    }
  }

  const handleAddTask = (status: EditableTaskStatus) => {
    setCreateDialogStatus(status)
    setCreateDialogOpen(true)
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Задачи</h1>
          <p className="text-muted-foreground">
            Управляйте задачами и отслеживайте прогресс
          </p>
        </div>
        <div className="flex gap-2">
          {/* Filters */}
          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as TaskStatus | "all")}>
            <SelectTrigger className="w-[160px]">
              <Filter className="mr-2 size-4" />
              <SelectValue placeholder="Все статусы" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все статусы</SelectItem>
              <SelectItem value="todo">К выполнению</SelectItem>
              <SelectItem value="in_progress">В работе</SelectItem>
              <SelectItem value="done">Готово</SelectItem>
            </SelectContent>
          </Select>

          <Select value={priorityFilter} onValueChange={(value) => setPriorityFilter(value as TaskPriority | "all")}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Все приоритеты" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все приоритеты</SelectItem>
              <SelectItem value="low">Низкий</SelectItem>
              <SelectItem value="medium">Средний</SelectItem>
              <SelectItem value="high">Высокий</SelectItem>
            </SelectContent>
          </Select>

          {/* Create Task Button */}
          <CreateTaskDialog
            open={createDialogOpen}
            onOpenChange={setCreateDialogOpen}
            initialStatus={createDialogStatus}
            onSubmit={handleCreateTask}
            isLoading={createTask.isLoading}
            trigger={
              <Button className="gap-2">
                <Plus className="size-4" />
                Создать задачу
              </Button>
            }
          />
        </div>
      </div>

      {/* Kanban Board */}
      {isLoading ? (
        <div className="flex h-96 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : (
        <KanbanBoard
          tasks={filteredTasks}
          onTasksChange={handleTasksChange}
          onTaskClick={handleTaskClick}
          onTaskEdit={handleTaskEdit}
          onTaskDelete={handleTaskDelete}
          onAddTask={handleAddTask}
        />
      )}
    </div>
  )
}
