"use client"

import { useState } from "react"
import { Plus, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ContactCard, ContactListItem as ContactListItemView } from "@/components/contacts/contact-card"
import { ContactFilters } from "@/components/contacts/contact-filters"
import { useContactStore } from "@/stores/contact-store"
import { useContacts, useDeleteContact, usePauseContact, useResumeContact } from "@/hooks/use-contacts"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import type { ContactListItem } from "@/types"

// Sample data for development (will be replaced with API)
const sampleContacts: ContactListItem[] = [
  {
    id: "1",
    name: "Александр Петров",
    phone: "+77771234567",
    tags: ["друг", "одногруппник", "IT"],
    warmth: { score: 85, status: "green", last_interaction: new Date().toISOString() },
    closeness: "close",
  },
  {
    id: "2",
    name: "Мария Иванова",
    phone: "+77772345678",
    tags: ["коллега"],
    warmth: { score: 45, status: "yellow", last_interaction: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString() },
    closeness: "known",
  },
  {
    id: "3",
    name: "Дмитрий Козлов",
    phone: "+77773456789",
    tags: ["клиент", "бизнес"],
    warmth: { score: 20, status: "red", last_interaction: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString() },
    closeness: "distant",
  },
  {
    id: "4",
    name: "Анна Сидорова",
    phone: "+77774567890",
    tags: ["семья"],
    warmth: { score: 95, status: "green", last_interaction: new Date().toISOString() },
    closeness: "close",
  },
  {
    id: "5",
    name: "Игорь Новиков",
    phone: "+77775678901",
    tags: ["друг", "спорт"],
    warmth: { score: 60, status: "yellow", last_interaction: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
    closeness: "known",
    is_paused: true,
  },
  {
    id: "6",
    name: "Елена Морозова",
    phone: "+77776789012",
    tags: ["работа", "HR"],
    warmth: { score: 70, status: "green", last_interaction: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
  },
]

export default function ContactsPage() {
  const [page, setPage] = useState(1)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const filters = useContactStore((s) => s.filters)
  const sort = useContactStore((s) => s.sort)
  const viewMode = useContactStore((s) => s.viewMode)

  // TODO: Use real API when backend is ready
  // const { data, isLoading, error } = useContacts({ page, per_page: 20, ...filters, sort: sort.field, order: sort.order })

  const deleteContact = useDeleteContact()
  const pauseContact = usePauseContact()
  const resumeContact = useResumeContact()

  // Filter and sort sample data locally (development only)
  const filteredContacts = sampleContacts
    .filter((c) => {
      if (filters.search) {
        const search = filters.search.toLowerCase()
        if (!c.name.toLowerCase().includes(search) && !c.phone.includes(search)) {
          return false
        }
      }
      if (filters.warmth && c.warmth.status !== filters.warmth) return false
      if (filters.closeness && c.closeness !== filters.closeness) return false
      return true
    })
    .sort((a, b) => {
      const order = sort.order === "asc" ? 1 : -1
      switch (sort.field) {
        case "name":
          return a.name.localeCompare(b.name) * order
        case "warmth":
          return (a.warmth.score - b.warmth.score) * order
        default:
          return 0
      }
    })

  const handleDelete = async () => {
    if (deleteId) {
      // await deleteContact.mutateAsync(deleteId)
      setDeleteId(null)
    }
  }

  const handlePause = (id: string) => {
    // pauseContact.mutate({ id })
  }

  const handleResume = (id: string) => {
    // resumeContact.mutate(id)
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Контакты</h1>
          <p className="text-muted-foreground">
            Управляйте вашими контактами и связями
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="size-4" />
          Добавить контакт
        </Button>
      </div>

      {/* Filters */}
      <ContactFilters />

      {/* Content */}
      {filteredContacts.length === 0 ? (
        <EmptyState />
      ) : viewMode === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredContacts.map((contact) => (
            <ContactCard
              key={contact.id}
              contact={contact}
              onPause={handlePause}
              onResume={handleResume}
              onDelete={setDeleteId}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredContacts.map((contact) => (
            <ContactListItemView
              key={contact.id}
              contact={contact}
              onPause={handlePause}
              onResume={handleResume}
              onDelete={setDeleteId}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {filteredContacts.length > 0 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#" onClick={() => setPage((p) => Math.max(1, p - 1))} />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#" isActive>
                {page}
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#" onClick={() => setPage((p) => p + 1)} />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить контакт?</AlertDialogTitle>
            <AlertDialogDescription>
              Это действие нельзя отменить. Контакт и вся история переписки будут удалены.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
      <div className="flex size-16 items-center justify-center rounded-full bg-muted">
        <Users className="size-8 text-muted-foreground" />
      </div>
      <h3 className="mt-4 text-lg font-semibold">Нет контактов</h3>
      <p className="mt-1 text-center text-sm text-muted-foreground">
        Добавьте первый контакт или импортируйте из WhatsApp
      </p>
      <div className="mt-4 flex gap-2">
        <Button>
          <Plus className="mr-2 size-4" />
          Добавить контакт
        </Button>
        <Button variant="outline">Импорт из WhatsApp</Button>
      </div>
    </div>
  )
}

function ContactsLoading() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="h-[120px] rounded-lg" />
      ))}
    </div>
  )
}
