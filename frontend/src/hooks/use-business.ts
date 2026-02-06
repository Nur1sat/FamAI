'use client'

import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { api } from '@/lib/api'
import type { Business, Product, ProductCreate, ProductUpdate, Order, OrderStatus, BusinessStats } from '@/types/business'

interface BackendBusiness {
  user_id: string
  name: string
  description?: string | null
  industry?: string | null
  address?: string | null
  phone?: string | null
  email?: string | null
  website?: string | null
  created_at: string
  updated_at: string
}

interface BackendProduct {
  id: string
  user_id: string
  name: string
  description?: string | null
  price: number
  currency: string
  sku?: string | null
  active: boolean
  tags: string[]
  created_at: string
  updated_at: string
}

interface BackendOrderItem {
  product_id?: string | null
  name: string
  quantity: number
  price: number
  currency: string
}

interface BackendOrder {
  id: string
  user_id: string
  contact_id?: string | null
  items: BackendOrderItem[]
  status: string
  total: number
  currency: string
  notes?: string | null
  created_at: string
  updated_at: string
}

function toFrontendBusiness(b: BackendBusiness): Business {
  return {
    id: b.user_id,
    user_id: b.user_id,
    name: b.name,
    description: b.description || undefined,
    contact_phone: b.phone || undefined,
    contact_email: b.email || undefined,
    address: b.address || undefined,
    created_at: b.created_at,
    updated_at: b.updated_at,
  }
}

function toFrontendProduct(p: BackendProduct): Product {
  return {
    id: p.id,
    business_id: p.user_id,
    name: p.name,
    description: p.description || undefined,
    price: p.price,
    currency: p.currency,
    is_active: !!p.active,
    created_at: p.created_at,
    updated_at: p.updated_at,
  }
}

function mapOrderStatus(status: string): OrderStatus {
  const s = (status || '').toLowerCase()
  if (s === 'confirmed') return 'confirmed'
  if (s === 'completed' || s === 'done') return 'completed'
  if (s === 'cancelled' || s === 'canceled') return 'cancelled'
  return 'pending'
}

function toBackendOrderStatus(status: OrderStatus): string {
  if (status === 'pending') return 'new'
  return status
}

function toFrontendOrder(o: BackendOrder): Order {
  return {
    id: o.id,
    business_id: o.user_id,
    contact_id: o.contact_id || undefined,
    contact_name: '',
    contact_phone: '',
    products: (o.items || []).map((it) => ({
      product_id: it.product_id || '',
      product_name: it.name,
      quantity: it.quantity,
      price: it.price,
    })),
    total: o.total,
    currency: o.currency,
    status: mapOrderStatus(o.status),
    notes: o.notes || undefined,
    created_at: o.created_at,
    updated_at: o.updated_at,
  }
}

export function useBusiness() {
  const query = useQuery({
    queryKey: ['business'],
    queryFn: async () => {
      const result = await api.get<BackendBusiness>('/business')
      if (!result.success) {
        // If no profile yet, treat as empty.
        if (result.error.code === 'NOT_FOUND') return null
        throw new Error(result.error.message)
      }
      return toFrontendBusiness(result.data)
    },
    enabled: api.isAuthenticated(),
  })

  return {
    business: query.data || null,
    isLoading: query.isLoading,
  }
}

export function useProducts() {
  const qc = useQueryClient()

  const query = useQuery({
    queryKey: ['business', 'products'],
    queryFn: async () => {
      const result = await api.get<BackendProduct[]>('/business/products?page=1&page_size=100')
      if (!result.success) throw new Error(result.error.message)
      return result.data.map(toFrontendProduct)
    },
    enabled: api.isAuthenticated(),
  })

  const createMutation = useMutation({
    mutationFn: async (data: ProductCreate) => {
      const payload = {
        name: data.name,
        description: data.description,
        price: data.price,
        currency: data.currency || 'USD',
        active: data.is_active ?? true,
      }
      const result = await api.post<BackendProduct>('/business/products', payload)
      if (!result.success) throw new Error(result.error.message)
      return toFrontendProduct(result.data)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['business', 'products'] }),
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ProductUpdate }) => {
      const payload: Record<string, unknown> = {
        name: data.name,
        description: data.description,
        price: data.price,
        currency: data.currency,
      }
      if (data.is_active !== undefined) payload.active = data.is_active

      const result = await api.put<BackendProduct>(`/business/products/${id}`, payload)
      if (!result.success) throw new Error(result.error.message)
      return toFrontendProduct(result.data)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['business', 'products'] }),
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const result = await api.delete<void>(`/business/products/${id}`)
      if (!result.success) throw new Error(result.error.message)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['business', 'products'] }),
  })

  return {
    products: query.data || [],
    isLoading: query.isLoading,
    createProduct: (data: ProductCreate) => void createMutation.mutate(data),
    updateProduct: (id: string, data: ProductUpdate) => void updateMutation.mutate({ id, data }),
    deleteProduct: (id: string) => void deleteMutation.mutate(id),
    toggleActive: (id: string) => {
      const p = (query.data || []).find((x) => x.id === id)
      if (!p) return
      void updateMutation.mutate({ id, data: { is_active: !p.is_active } })
    },
  }
}

export function useOrders() {
  const qc = useQueryClient()

  const query = useQuery({
    queryKey: ['business', 'orders'],
    queryFn: async () => {
      const result = await api.get<BackendOrder[]>('/business/orders?page=1&page_size=100')
      if (!result.success) throw new Error(result.error.message)
      return result.data.map(toFrontendOrder)
    },
    enabled: api.isAuthenticated(),
  })

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: OrderStatus }) => {
      const result = await api.put<BackendOrder>(`/business/orders/${id}`, { status: toBackendOrderStatus(status) })
      if (!result.success) throw new Error(result.error.message)
      return toFrontendOrder(result.data)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['business', 'orders'] }),
  })

  return {
    orders: query.data || [],
    isLoading: query.isLoading,
    updateOrderStatus: (id: string, status: OrderStatus) => void updateStatusMutation.mutate({ id, status }),
  }
}

export function useBusinessStats(): BusinessStats {
  const productsQuery = useQuery({
    queryKey: ['business', 'products'],
    queryFn: async () => {
      const result = await api.get<BackendProduct[]>('/business/products?page=1&page_size=100')
      if (!result.success) throw new Error(result.error.message)
      return result.data.map(toFrontendProduct)
    },
    enabled: api.isAuthenticated(),
  })

  const ordersQuery = useQuery({
    queryKey: ['business', 'orders'],
    queryFn: async () => {
      const result = await api.get<BackendOrder[]>('/business/orders?page=1&page_size=100')
      if (!result.success) throw new Error(result.error.message)
      return result.data.map(toFrontendOrder)
    },
    enabled: api.isAuthenticated(),
  })

  return useMemo(() => {
    const products = productsQuery.data || []
    const orders = ordersQuery.data || []
    return {
      total_products: products.length,
      active_products: products.filter((p) => p.is_active).length,
      total_orders: orders.length,
      pending_orders: orders.filter((o) => o.status === 'pending').length,
      completed_orders: orders.filter((o) => o.status === 'completed').length,
      total_revenue: orders.filter((o) => o.status === 'completed').reduce((acc, o) => acc + o.total, 0),
    }
  }, [productsQuery.data, ordersQuery.data])
}
