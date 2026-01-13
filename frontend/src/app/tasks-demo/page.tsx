'use client'

import * as React from 'react'
import { Plus, Filter, LayoutGrid, List } from 'lucide-react'
import { KanbanBoard } from '@/components/tasks'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { DatePicker } from '@/components/common'
import { useTasks } from '@/hooks/use-tasks'
import type { Task, TaskStatus, TaskPriority, TaskCreate } from '@/types'

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Низкий' },
  { value: 'medium', label: 'Средний' },
  { value: 'high', label: 'Высокий' },
]

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'К выполнению' },
  { value: 'in_progress', label: 'В работе' },
  { value: 'done', label: 'Готово' },
]

export default function TasksDemoPage() {
  const { allTasks, setTasks } = useTasks()
  const [filterPriority, setFilterPriority] = React.useState<string>('all')

  // Dialog state
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false)
  const [editDialogOpen, setEditDialogOpen] = React.useState(false)
  const [editingTask, setEditingTask] = React.useState<Task | null>(null)
  const [createStatus, setCreateStatus] = React.useState<TaskStatus>('todo')

  // Form state
  const [title, setTitle] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [priority, setPriority] = React.useState<TaskPriority>('medium')
  const [status, setStatus] = React.useState<TaskStatus>('todo')
  const [dueDate, setDueDate] = React.useState<Date | undefined>()
  const [tags, setTags] = React.useState('')

  // Filtered tasks
  const filteredTasks = React.useMemo(() => {
    if (filterPriority === 'all') return allTasks
    return allTasks.filter((t) => t.priority === filterPriority)
  }, [allTasks, filterPriority])

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setPriority('medium')
    setStatus('todo')
    setDueDate(undefined)
    setTags('')
  }

  const handleAddTask = (targetStatus: TaskStatus) => {
    setCreateStatus(targetStatus)
    setStatus(targetStatus)
    resetForm()
    setCreateDialogOpen(true)
  }

  const handleCreateTask = () => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      user_id: 'u1',
      title,
      description: description || undefined,
      status,
      priority,
      due_date: dueDate?.toISOString(),
      tags: tags ? tags.split(',').map((t) => t.trim()) : [],
      source: 'manual',
      notifications: { reminder: false, deadline: false },
      work_logs: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    setTasks([...allTasks, newTask])
    setCreateDialogOpen(false)
    resetForm()
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setTitle(task.title)
    setDescription(task.description || '')
    setPriority(task.priority)
    setStatus(task.status)
    setDueDate(task.due_date ? new Date(task.due_date) : undefined)
    setTags(task.tags?.join(', ') || '')
    setEditDialogOpen(true)
  }

  const handleUpdateTask = () => {
    if (!editingTask) return

    const updatedTasks = allTasks.map((t) =>
      t.id === editingTask.id
        ? {
            ...t,
            title,
            description: description || undefined,
            priority,
            status,
            due_date: dueDate?.toISOString(),
            tags: tags ? tags.split(',').map((s) => s.trim()) : [],
            updated_at: new Date().toISOString(),
          }
        : t
    )
    setTasks(updatedTasks)
    setEditDialogOpen(false)
    resetForm()
    setEditingTask(null)
  }

  const handleDeleteTask = (task: Task) => {
    if (confirm(`Удалить "${task.title}"?`)) {
      setTasks(allTasks.filter((t) => t.id !== task.id))
    }
  }

  const handleTaskClick = (task: Task) => {
    console.log('Task clicked:', task)
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold md:text-3xl">Tasks Kanban</h1>
            <p className="text-muted-foreground">
              Sprint 4 - Drag & Drop Kanban Board (Frontend 2)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-[140px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Фильтр" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все</SelectItem>
                {PRIORITY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={() => handleAddTask('todo')}>
              <Plus className="mr-2 h-4 w-4" />
              Новая задача
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-4">
          <Badge variant="secondary" className="text-sm">
            Всего: {filteredTasks.length}
          </Badge>
          <Badge variant="outline" className="text-sm">
            К выполнению: {filteredTasks.filter((t) => t.status === 'todo').length}
          </Badge>
          <Badge variant="outline" className="text-sm text-blue-600">
            В работе: {filteredTasks.filter((t) => t.status === 'in_progress').length}
          </Badge>
          <Badge variant="outline" className="text-sm text-green-600">
            Готово: {filteredTasks.filter((t) => t.status === 'done').length}
          </Badge>
        </div>

        {/* Kanban Board */}
        <KanbanBoard
          tasks={filteredTasks}
          onTasksChange={setTasks}
          onTaskClick={handleTaskClick}
          onTaskEdit={handleEditTask}
          onTaskDelete={handleDeleteTask}
          onAddTask={handleAddTask}
        />

        {/* Info */}
        <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
          <p>
            🔧 <strong>Demo Mode:</strong> Перетаскивайте карточки между колонками!
            Drag & Drop работает с @dnd-kit.
          </p>
        </div>
      </div>

      {/* Create Task Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Новая задача</DialogTitle>
            <DialogDescription>
              Создайте задачу для Kanban доски
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Название</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Введите название задачи"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Описание</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Описание (опционально)"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Приоритет</Label>
                <Select value={priority} onValueChange={(v) => setPriority(v as TaskPriority)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITY_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Статус</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as TaskStatus)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Дедлайн</Label>
              <DatePicker
                date={dueDate}
                onSelect={setDueDate}
                placeholder="Выберите дату"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tags">Теги (через запятую)</Label>
              <Input
                id="tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="frontend, ui, bug"
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Отмена
              </Button>
              <Button onClick={handleCreateTask} disabled={!title.trim()}>
                Создать
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Task Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Редактировать задачу</DialogTitle>
            <DialogDescription>
              Измените параметры задачи
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Название</Label>
              <Input
                id="edit-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Описание</Label>
              <Textarea
                id="edit-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Приоритет</Label>
                <Select value={priority} onValueChange={(v) => setPriority(v as TaskPriority)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITY_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Статус</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as TaskStatus)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Дедлайн</Label>
              <DatePicker
                date={dueDate}
                onSelect={setDueDate}
                placeholder="Выберите дату"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-tags">Теги</Label>
              <Input
                id="edit-tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                Отмена
              </Button>
              <Button onClick={handleUpdateTask} disabled={!title.trim()}>
                Сохранить
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
