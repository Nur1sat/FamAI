"use client"

import { useState } from "react"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ContactForm } from "@/components/contacts/contact-form"
import { useCreateContact } from "@/hooks/use-contacts"
import type { ContactCreate } from "@/types"
import { toast } from "sonner"

interface CreateContactDialogProps {
  trigger?: React.ReactNode
}

export function CreateContactDialog({ trigger }: CreateContactDialogProps) {
  const [open, setOpen] = useState(false)
  const createContact = useCreateContact()

  const handleSubmit = async (data: ContactCreate) => {
    try {
      await createContact.mutateAsync(data)
      toast.success("Контакт создан")
      setOpen(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Ошибка создания")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="mr-2 size-4" />
            Добавить контакт
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Новый контакт</DialogTitle>
          <DialogDescription>
            Заполните информацию о контакте
          </DialogDescription>
        </DialogHeader>
        <ContactForm
          onSubmit={handleSubmit}
          onCancel={() => setOpen(false)}
          isLoading={createContact.isPending}
        />
      </DialogContent>
    </Dialog>
  )
}
