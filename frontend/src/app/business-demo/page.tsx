'use client'

import * as React from 'react'
import { Plus, Package, ShoppingCart } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ProductCard,
  ProductForm,
  OrderList,
  BusinessStats,
} from '@/components/business'
import { useBusiness, useProducts, useOrders } from '@/hooks/use-business'
import type { Product, ProductCreate, OrderStatus } from '@/types/business'

export default function BusinessDemoPage() {
  const { business } = useBusiness()
  const { products, createProduct, updateProduct, deleteProduct, toggleActive } =
    useProducts()
  const { orders, updateOrderStatus } = useOrders()

  const [productDialogOpen, setProductDialogOpen] = React.useState(false)
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null)
  const [orderFilter, setOrderFilter] = React.useState<string>('all')

  // Calculate stats
  const stats = {
    total_products: products.length,
    active_products: products.filter((p) => p.is_active).length,
    total_orders: orders.length,
    pending_orders: orders.filter((o) => o.status === 'pending').length,
    completed_orders: orders.filter((o) => o.status === 'completed').length,
    total_revenue: orders
      .filter((o) => o.status === 'completed')
      .reduce((acc, o) => acc + o.total, 0),
  }

  const filteredOrders =
    orderFilter === 'all'
      ? orders
      : orders.filter((o) => o.status === orderFilter)

  const handleCreateProduct = (data: ProductCreate) => {
    createProduct(data)
    setProductDialogOpen(false)
  }

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product)
    setProductDialogOpen(true)
  }

  const handleUpdateProduct = (data: ProductCreate) => {
    if (editingProduct) {
      updateProduct(editingProduct.id, data)
      setEditingProduct(null)
      setProductDialogOpen(false)
    }
  }

  const handleDeleteProduct = (product: Product) => {
    if (confirm(`Удалить "${product.name}"?`)) {
      deleteProduct(product.id)
    }
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="space-y-1">
          <h1 className="text-2xl font-bold md:text-3xl">Business Demo</h1>
          <p className="text-muted-foreground">
            Sprint 8 - Business Module (Frontend 2)
          </p>
        </div>

        {/* Business Info */}
        {business && (
          <Card>
            <CardHeader>
              <CardTitle>{business.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{business.description}</p>
              <div className="mt-2 flex flex-wrap gap-4 text-sm">
                <span>📞 {business.contact_phone}</span>
                <span>✉️ {business.contact_email}</span>
                <span>📍 {business.address}</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats */}
        <BusinessStats stats={stats} />

        {/* Tabs */}
        <Tabs defaultValue="products">
          <TabsList>
            <TabsTrigger value="products" className="gap-2">
              <Package className="h-4 w-4" />
              Услуги ({products.length})
            </TabsTrigger>
            <TabsTrigger value="orders" className="gap-2">
              <ShoppingCart className="h-4 w-4" />
              Заказы ({orders.length})
            </TabsTrigger>
          </TabsList>

          {/* Products Tab */}
          <TabsContent value="products" className="space-y-4">
            <div className="flex justify-end">
              <Button onClick={() => setProductDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Добавить услугу
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onEdit={handleEditProduct}
                  onDelete={handleDeleteProduct}
                  onToggleActive={(product) => toggleActive(product.id)}
                />
              ))}
            </div>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-4">
            <div className="flex justify-end">
              <Select value={orderFilter} onValueChange={setOrderFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Фильтр" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все</SelectItem>
                  <SelectItem value="pending">Ожидают</SelectItem>
                  <SelectItem value="confirmed">Подтверждены</SelectItem>
                  <SelectItem value="completed">Выполнены</SelectItem>
                  <SelectItem value="cancelled">Отменены</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <OrderList
              orders={filteredOrders}
              onStatusChange={updateOrderStatus}
            />
          </TabsContent>
        </Tabs>

        {/* Info */}
        <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
          <p>
            🔧 <strong>Demo Mode:</strong> Управление услугами и заказами для бизнеса
          </p>
        </div>
      </div>

      {/* Product Dialog */}
      <Dialog
        open={productDialogOpen}
        onOpenChange={(open) => {
          setProductDialogOpen(open)
          if (!open) setEditingProduct(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? 'Редактировать услугу' : 'Новая услуга'}
            </DialogTitle>
            <DialogDescription>
              {editingProduct
                ? 'Измените параметры услуги'
                : 'Добавьте новую услугу или товар'}
            </DialogDescription>
          </DialogHeader>
          <ProductForm
            initialValues={
              editingProduct
                ? {
                    name: editingProduct.name,
                    description: editingProduct.description,
                    price: editingProduct.price,
                    duration_minutes: editingProduct.duration_minutes,
                    category: editingProduct.category,
                    is_active: editingProduct.is_active,
                  }
                : undefined
            }
            onSubmit={editingProduct ? handleUpdateProduct : handleCreateProduct}
            onCancel={() => {
              setProductDialogOpen(false)
              setEditingProduct(null)
            }}
            submitLabel={editingProduct ? 'Сохранить' : 'Создать'}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
