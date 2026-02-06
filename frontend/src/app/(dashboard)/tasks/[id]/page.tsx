"use client"

import { useParams, useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { TaskDetail } from "@/components/tasks"
import { useTasks, useUpdateTask, useDeleteTask } from "@/hooks/use-tasks"
import type { Task, EditableTaskStatus, TaskUpdate } from "@/types"

export default function TaskDetailPage() {
  const params = useParams()
  const router = useRouter()
  const taskId = params.id as string

  const { tasks } = useTasks()
  const task = tasks.find((t) => t.id === taskId)
  const updateTask = useUpdateTask()
  const deleteTask = useDeleteTask()

  if (!task) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-8">
        <h2 className="text-xl font-semibold">Задача не найдена</h2>
        <Button onClick={() => router.push("/tasks")}>
          <ArrowLeft className="mr-2 size-4" />
          Вернуться к задачам
        </Button>
      </div>
    )
  }

  const handleStatusChange = async (status: EditableTaskStatus) => {
    await updateTask.mutateAsync({ id: task.id, data: { status } as TaskUpdate })
  }

  const handleEdit = () => {
    router.push(`/tasks/${task.id}?edit=true`)
  }

  const handleDelete = async () => {
    if (confirm(`Удалить задачу "${task.title}"?`)) {
      await deleteTask.mutateAsync(task.id)
      router.push("/tasks")
    }
  }

  const handleBack = () => {
    router.push("/tasks")
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <Button variant="ghost" onClick={handleBack} className="w-fit">
        <ArrowLeft className="mr-2 size-4" />
        Назад к задачам
      </Button>

      <TaskDetail
        task={task}
        onBack={handleBack}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onStatusChange={handleStatusChange}
      />
    </div>
  )
}
