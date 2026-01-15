'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { cn } from '@/lib/utils'
import type { ProductCreate } from '@/types/business'

const productFormSchema = z.object({
  name: z.string().min(1, 'Введите название'),
  description: z.string().optional(),
  price: z.number().min(0, 'Цена не может быть отрицательной'),
  duration_minutes: z.number().min(0).optional(),
  category: z.string().optional(),
  is_active: z.boolean(),
})

type ProductFormValues = z.infer<typeof productFormSchema>

interface ProductFormProps {
  initialValues?: Partial<ProductFormValues>
  onSubmit: (data: ProductCreate) => void
  onCancel?: () => void
  isLoading?: boolean
  submitLabel?: string
  className?: string
}

export function ProductForm({
  initialValues,
  onSubmit,
  onCancel,
  isLoading = false,
  submitLabel = 'Сохранить',
  className,
}: ProductFormProps) {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: initialValues?.name || '',
      description: initialValues?.description || '',
      price: initialValues?.price || 0,
      duration_minutes: initialValues?.duration_minutes || 0,
      category: initialValues?.category || '',
      is_active: initialValues?.is_active ?? true,
    },
  })

  const handleSubmit = (values: ProductFormValues) => {
    onSubmit({
      name: values.name,
      description: values.description,
      price: values.price,
      duration_minutes: values.duration_minutes || undefined,
      category: values.category || undefined,
      is_active: values.is_active,
    })
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className={cn('space-y-6', className)}
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Название</FormLabel>
              <FormControl>
                {/* Исправлен placeholder, убран слэш для фикса ошибки сборки */}
                <Input placeholder="Название услуги или товара" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Описание</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Описание (опционально)"
                  rows={3}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Цена (KZT)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={0}
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="duration_minutes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Длительность (мин)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={0}
                    step={5}
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Категория</FormLabel>
              <FormControl>
                <Input placeholder="Категория (опционально)" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="is_active"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <FormLabel className="cursor-pointer">Активен</FormLabel>
                <p className="text-sm text-muted-foreground">
                  Показывать в списке услуг
                </p>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-3 pt-4">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Отмена
            </Button>
          )}
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Сохранение...' : submitLabel}
          </Button>
        </div>
      </form>
    </Form>
  )
}