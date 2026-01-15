'use client'

import { useState, useCallback } from 'react'
import type {
  Business,
  Product,
  ProductCreate,
  Order,
  OrderCreate,
  BusinessStats,
} from '@/types/business'

// TODO: Заменить на реальные API вызовы с React Query когда будет backend

const DEMO_BUSINESS: Business = {
  id: 'b1',
  user_id: 'u1',
  name: 'Салон красоты "Элегант"',
  description: 'Профессиональные услуги красоты',
  contact_phone: '+7 777 999 8888',
  contact_email: 'elegant@example.com',
  address: 'г. Алматы, ул. Абая 100',
  working_hours: {
    monday: { open: '09:00', close: '20:00' },
    tuesday: { open: '09:00', close: '20:00' },
    wednesday: { open: '09:00', close: '20:00' },
    thursday: { open: '09:00', close: '20:00' },
    friday: { open: '09:00', close: '20:00' },
    saturday: { open: '10:00', close: '18:00' },
    sunday: { open: '10:00', close: '18:00', is_closed: true },
  },
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

const DEMO_PRODUCTS: Product[] = [
  {
    id: 'p1',
    business_id: 'b1',
    name: 'Стрижка женская',
    description: 'Стрижка с укладкой',
    price: 5000,
    currency: 'KZT',
    duration_minutes: 60,
    is_active: true,
    category: 'Стрижки',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'p2',
    business_id: 'b1',
    name: 'Маникюр',
    description: 'Классический маникюр с покрытием',
    price: 3500,
    currency: 'KZT',
    duration_minutes: 45,
    is_active: true,
    category: 'Ногти',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'p3',
    business_id: 'b1',
    name: 'Окрашивание',
    description: 'Окрашивание волос',
    price: 15000,
    currency: 'KZT',
    duration_minutes: 120,
    is_active: true,
    category: 'Окрашивание',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'p4',
    business_id: 'b1',
    name: 'Массаж лица',
    description: 'Расслабляющий массаж',
    price: 4000,
    currency: 'KZT',
    duration_minutes: 30,
    is_active: false,
    category: 'Уход',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

const DEMO_ORDERS: Order[] = [
  {
    id: 'o1',
    business_id: 'b1',
    contact_id: 'c1',
    contact_name: 'Мария Иванова',
    contact_phone: '+7 777 234 5678',
    products: [{ product_id: 'p1', product_name: 'Стрижка женская', quantity: 1, price: 5000 }],
    total: 5000,
    currency: 'KZT',
    status: 'pending',
    scheduled_at: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'o2',
    business_id: 'b1',
    contact_name: 'Анна Петрова',
    contact_phone: '+7 777 345 6789',
    products: [
      { product_id: 'p1', product_name: 'Стрижка женская', quantity: 1, price: 5000 },
      { product_id: 'p2', product_name: 'Маникюр', quantity: 1, price: 3500 },
    ],
    total: 8500,
    currency: 'KZT',
    status: 'confirmed',
    scheduled_at: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'o3',
    business_id: 'b1',
    contact_name: 'Елена Сидорова',
    contact_phone: '+7 777 456 7890',
    products: [{ product_id: 'p3', product_name: 'Окрашивание', quantity: 1, price: 15000 }],
    total: 15000,
    currency: 'KZT',
    status: 'completed',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export function useBusiness() {
  const [business, setBusiness] = useState<Business | null>(DEMO_BUSINESS)
  const [isLoading, setIsLoading] = useState(false)

  return { business, setBusiness, isLoading }
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS)
  const [isLoading, setIsLoading] = useState(false)

  const createProduct = useCallback(async (data: ProductCreate) => {
    const newProduct: Product = {
      ...data,
      id: `p-${Date.now()}`,
      business_id: 'b1',
      currency: data.currency || 'KZT',
      is_active: data.is_active ?? true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    setProducts((prev) => [...prev, newProduct])
    return newProduct
  }, [])

  const updateProduct = useCallback(async (id: string, data: Partial<ProductCreate>) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, ...data, updated_at: new Date().toISOString() }
          : p
      )
    )
  }, [])

  const deleteProduct = useCallback(async (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const toggleActive = useCallback(async (id: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, is_active: !p.is_active, updated_at: new Date().toISOString() }
          : p
      )
    )
  }, [])

  return { products, setProducts, createProduct, updateProduct, deleteProduct, toggleActive, isLoading }
}

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>(DEMO_ORDERS)
  const [isLoading, setIsLoading] = useState(false)

  const updateOrderStatus = useCallback(
    async (id: string, status: Order['status']) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === id
            ? { ...o, status, updated_at: new Date().toISOString() }
            : o
        )
      )
    },
    []
  )

  return { orders, setOrders, updateOrderStatus, isLoading }
}

export function useBusinessStats(): BusinessStats {
  const { products } = useProducts()
  const { orders } = useOrders()

  return {
    total_products: products.length,
    active_products: products.filter((p) => p.is_active).length,
    total_orders: orders.length,
    pending_orders: orders.filter((o) => o.status === 'pending').length,
    completed_orders: orders.filter((o) => o.status === 'completed').length,
    total_revenue: orders
      .filter((o) => o.status === 'completed')
      .reduce((acc, o) => acc + o.total, 0),
  }
}
