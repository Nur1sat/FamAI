"use client"

import { useState } from "react"
import { Plus, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ContactCard, ContactListItem as ContactListItemView } from "@/components/contacts/contact-card"
import { ContactFilters } from "@/components/contacts/contact-filters"
import { useContactStore } from "@/stores/contact-store"
import { useContacts, useDeleteContact, usePauseContact, useResumeContact } from "@/hooks/use-contacts"
import { EmptyContacts, SkeletonCardList } from "@/components/common"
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

export default function ContactsPage() {
  const [page, setPage] = useState(1)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const filters = useContactStore((s) => s.filters)
  const sort = useContactStore((s) => s.sort)
  const viewMode = useContactStore((s) => s.viewMode)

  const { data, isLoading, error } = useContacts({
    page,
    per_page: 20,
    ...filters,
    sort: sort.field,
    order: sort.order,
  })

  const deleteContact = useDeleteContact()
  const pauseContact = usePauseContact()
  const resumeContact = useResumeContact()

  const items = data?.items || []
  const totalPages = data?.total_pages || 1

  const handleDelete = async () => {
    if (deleteId) {
      await deleteContact.mutateAsync(deleteId)
      setDeleteId(null)
    }
  }

  const handlePause = (id: string) => {
    pauseContact.mutate({ id })
  }

  const handleResume = (id: string) => {
    resumeContact.mutate(id)
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 p-4 md:p-6">
        <SkeletonCardList />
      </div>
    )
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
      {error ? (
        <div className="text-sm text-destructive">{error.message}</div>
      ) : items.length === 0 ? (
        <EmptyContacts onAdd={() => {/* TODO: Open create dialog */}} />
      ) : viewMode === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((contact) => (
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
          {items.map((contact) => (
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
      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#" isActive>
                {page}
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              />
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
