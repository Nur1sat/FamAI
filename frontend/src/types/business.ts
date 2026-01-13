// Business Types

export interface Business {
  id: string
  user_id: string
  name: string
  description?: string
  logo_url?: string
  contact_phone?: string
  contact_email?: string
  address?: string
  working_hours?: WorkingHours
  created_at: string
  updated_at: string
}

export interface WorkingHours {
  monday?: DayHours
  tuesday?: DayHours
  wednesday?: DayHours
  thursday?: DayHours
  friday?: DayHours
  saturday?: DayHours
  sunday?: DayHours
}

export interface DayHours {
  open: string
  close: string
  is_closed?: boolean
}

export interface Product {
  id: string
  business_id: string
  name: string
  description?: string
  price: number
  currency: string
  duration_minutes?: number
  image_url?: string
  is_active: boolean
  category?: string
  created_at: string
  updated_at: string
}

export interface ProductCreate {
  name: string
  description?: string
  price: number
  currency?: string
  duration_minutes?: number
  image_url?: string
  is_active?: boolean
  category?: string
}

export interface ProductUpdate extends Partial<ProductCreate> {}

export type OrderStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'

export interface Order {
  id: string
  business_id: string
  contact_id?: string
  contact_name: string
  contact_phone: string
  products: OrderProduct[]
  total: number
  currency: string
  status: OrderStatus
  notes?: string
  scheduled_at?: string
  created_at: string
  updated_at: string
}

export interface OrderProduct {
  product_id: string
  product_name: string
  quantity: number
  price: number
}

export interface OrderCreate {
  contact_id?: string
  contact_name: string
  contact_phone: string
  products: { product_id: string; quantity: number }[]
  notes?: string
  scheduled_at?: string
}

export interface BusinessStats {
  total_products: number
  active_products: number
  total_orders: number
  pending_orders: number
  completed_orders: number
  total_revenue: number
}
