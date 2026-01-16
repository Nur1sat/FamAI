"use client"

import { useState } from "react"
import { Plus, Package, ShoppingCart } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BusinessStats, ProductCard, ProductForm, OrderList } from "@/components/business"
import { useBusiness, useProducts, useOrders, useBusinessStats } from "@/hooks/use-business"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import type { Product, ProductCreate, OrderStatus } from "@/types/business"

export default function BusinessPage() {
  const router = useRouter()
  const { business, isLoading: businessLoading } = useBusiness()
  const { products, createProduct, updateProduct, deleteProduct, toggleActive, isLoading: productsLoading } = useProducts()
  const { orders, updateOrderStatus, isLoading: ordersLoading } = useOrders()
  const stats = useBusinessStats()

  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [deleteProductId, setDeleteProductId] = useState<string | null>(null)

  const handleCreateProduct = (data: ProductCreate) => {
    createProduct(data)
    setCreateDialogOpen(false)
  }

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product)
  }

  const handleUpdateProduct = (data: ProductCreate) => {
    if (editingProduct) {
      updateProduct(editingProduct.id, data)
      setEditingProduct(null)
    }
  }

  const handleDeleteProduct = () => {
    if (deleteProductId) {
      deleteProduct(deleteProductId)
      setDeleteProductId(null)
    }
  }

  const handleOrderStatusChange = (orderId: string, status: OrderStatus) => {
    updateOrderStatus(orderId, status)
  }

  const handleContactClick = (contactId: string) => {
    router.push(`/contacts/${contactId}`)
  }

  if (businessLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Бизнес</h1>
          <p className="text-muted-foreground">
            {business?.name || "Управление бизнесом"}
          </p>
        </div>
        <Button
          className="gap-2"
          onClick={() => setCreateDialogOpen(true)}
        >
          <Plus className="size-4" />
          Добавить услугу
        </Button>
      </div>

      {/* Stats */}
      <BusinessStats stats={stats} />

      {/* Tabs */}
      <Tabs defaultValue="products" className="space-y-4">
        <TabsList>
          <TabsTrigger value="products" className="gap-2">
            <Package className="size-4" />
            Услуги ({products.length})
          </TabsTrigger>
          <TabsTrigger value="orders" className="gap-2">
            <ShoppingCart className="size-4" />
            Заказы ({orders.length})
          </TabsTrigger>
        </TabsList>

        {/* Products Tab */}
        <TabsContent value="products" className="space-y-4">
          {productsLoading ? (
            <div className="flex h-96 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : products.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <Package className="mb-4 size-12 text-muted-foreground" />
                <h3 className="mb-2 text-lg font-semibold">Нет услуг</h3>
                <p className="mb-4 text-sm text-muted-foreground">
                  Добавьте первую услугу для вашего бизнеса
                </p>
                <Button onClick={() => setCreateDialogOpen(true)}>
                  <Plus className="mr-2 size-4" />
                  Добавить услугу
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onEdit={handleEditProduct}
                  onDelete={(p) => setDeleteProductId(p.id)}
                  onToggleActive={(p) => toggleActive(p.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Orders Tab */}
        <TabsContent value="orders" className="space-y-4">
          {ordersLoading ? (
            <div className="flex h-96 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : orders.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <ShoppingCart className="mb-4 size-12 text-muted-foreground" />
                <h3 className="mb-2 text-lg font-semibold">Нет заказов</h3>
                <p className="text-sm text-muted-foreground">
                  Заказы будут отображаться здесь
                </p>
              </CardContent>
            </Card>
          ) : (
            <OrderList
              orders={orders}
              onStatusChange={handleOrderStatusChange}
              onContactClick={handleContactClick}
            />
          )}
        </TabsContent>
      </Tabs>

      {/* Create Product Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Добавить услугу</DialogTitle>
          </DialogHeader>
          <ProductForm
            onSubmit={handleCreateProduct}
            onCancel={() => setCreateDialogOpen(false)}
            submitLabel="Создать"
          />
        </DialogContent>
      </Dialog>

      {/* Edit Product Dialog */}
      {editingProduct && (
        <Dialog open={!!editingProduct} onOpenChange={() => setEditingProduct(null)}>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Редактировать услугу</DialogTitle>
            </DialogHeader>
            <ProductForm
              initialValues={editingProduct}
              onSubmit={handleUpdateProduct}
              onCancel={() => setEditingProduct(null)}
              submitLabel="Сохранить"
            />
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteProductId}
        onOpenChange={(open) => !open && setDeleteProductId(null)}
        title="Удалить услугу?"
        description="Это действие нельзя отменить."
        confirmText="Удалить"
        variant="destructive"
        onConfirm={handleDeleteProduct}
      />
    </div>
  )
}
