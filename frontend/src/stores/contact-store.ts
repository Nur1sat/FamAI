"use client"

import { create } from "zustand"
import type { ContactFilters, ContactSort } from "@/types"

interface ContactState {
  selectedContactId: string | null
  filters: ContactFilters
  sort: ContactSort
  viewMode: "grid" | "list"
}

interface ContactActions {
  setSelectedContact: (id: string | null) => void
  setFilters: (filters: Partial<ContactFilters>) => void
  resetFilters: () => void
  setSort: (sort: ContactSort) => void
  setViewMode: (mode: "grid" | "list") => void
}

type ContactStore = ContactState & ContactActions

const defaultFilters: ContactFilters = {}

const defaultSort: ContactSort = {
  field: "name",
  order: "asc",
}

export const useContactStore = create<ContactStore>((set) => ({
  selectedContactId: null,
  filters: defaultFilters,
  sort: defaultSort,
  viewMode: "grid",

  setSelectedContact: (selectedContactId) => set({ selectedContactId }),

  setFilters: (newFilters) =>
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    })),

  resetFilters: () => set({ filters: defaultFilters }),

  setSort: (sort) => set({ sort }),

  setViewMode: (viewMode) => set({ viewMode }),
}))
