"use client"

import { useForm } from "react-hook-form"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { TagInput } from "@/components/common/tag-input"
import type { Contact, ContactCreate } from "@/types"

interface ContactFormData {
  name: string
  phone: string
  tags: string[]
  relationship_type: string
  closeness: string
  birthday_day: string
  birthday_month: string
  birthday_year: string
  occupation: string
  city: string
  communication_style: string
  auto_reply_enabled: boolean
  auto_reply_mode: string
  notes: string
}

interface ContactFormProps {
  contact?: Contact
  onSubmit: (data: ContactCreate) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

const relationshipOptions = [
  { value: "family", label: "Семья" },
  { value: "friend", label: "Друг" },
  { value: "colleague", label: "Коллега" },
  { value: "client", label: "Клиент" },
  { value: "business", label: "Бизнес" },
  { value: "acquaintance", label: "Знакомый" },
  { value: "other", label: "Другое" },
]

const closenessOptions = [
  { value: "close", label: "Близкий" },
  { value: "known", label: "Знакомый" },
  { value: "distant", label: "Далёкий" },
]

const communicationOptions = [
  { value: "formal", label: "Формальный" },
  { value: "business", label: "Деловой" },
  { value: "warm", label: "Тёплый" },
  { value: "friendly", label: "Дружеский" },
  { value: "casual", label: "Неформальный" },
]

const suggestedTags = [
  "семья", "друг", "коллега", "работа", "клиент", "бизнес",
  "спорт", "хобби", "учёба", "соседи", "IT", "HR"
]

export function ContactForm({ contact, onSubmit, onCancel, isLoading }: ContactFormProps) {
  const form = useForm<ContactFormData>({
    defaultValues: {
      name: contact?.name || "",
      phone: contact?.phone || "",
      tags: contact?.tags || [],
      relationship_type: contact?.relationship_type || "",
      closeness: contact?.closeness || "",
      birthday_day: contact?.birthday?.day?.toString() || "",
      birthday_month: contact?.birthday?.month?.toString() || "",
      birthday_year: contact?.birthday?.year?.toString() || "",
      occupation: contact?.occupation || "",
      city: contact?.location?.city || "",
      communication_style: contact?.communication_style || "",
      auto_reply_enabled: contact?.auto_reply?.enabled || false,
      auto_reply_mode: contact?.auto_reply?.mode || "prompter",
      notes: contact?.notes || "",
    },
  })

  const handleFormSubmit = async (data: ContactFormData) => {
    if (!data.name || !data.phone) {
      return
    }

    const payload: ContactCreate = {
      name: data.name,
      phone: data.phone,
      tags: data.tags,
      relationship_type: data.relationship_type as ContactCreate["relationship_type"],
      closeness: data.closeness as ContactCreate["closeness"],
      birthday: data.birthday_day && data.birthday_month
        ? {
            day: parseInt(data.birthday_day),
            month: parseInt(data.birthday_month),
            year: data.birthday_year ? parseInt(data.birthday_year) : undefined,
          }
        : undefined,
      occupation: data.occupation || undefined,
      location: data.city ? { city: data.city } : undefined,
      communication_style: data.communication_style as ContactCreate["communication_style"],
      auto_reply: {
        enabled: data.auto_reply_enabled,
        mode: data.auto_reply_mode as "off" | "prompter" | "auto",
      },
      notes: data.notes || undefined,
    }

    await onSubmit(payload)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            rules={{ required: "Имя обязательно" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Имя *</FormLabel>
                <FormControl>
                  <Input placeholder="Иван Иванов" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            rules={{
              required: "Телефон обязателен",
              pattern: {
                value: /^\+[1-9]\d{1,14}$/,
                message: "Формат: +77771234567",
              },
            }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Телефон *</FormLabel>
                <FormControl>
                  <Input placeholder="+77771234567" {...field} />
                </FormControl>
                <FormDescription>Формат: +77771234567</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Tags */}
        <FormField
          control={form.control}
          name="tags"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Теги</FormLabel>
              <FormControl>
                <TagInput
                  value={field.value}
                  onChange={field.onChange}
                  suggestions={suggestedTags}
                  placeholder="Добавить тег..."
                />
              </FormControl>
            </FormItem>
          )}
        />

        {/* Relationship */}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="relationship_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Тип отношений</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Выберите..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {relationshipOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="closeness"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Близость</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Выберите..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {closenessOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
        </div>

        {/* Birthday */}
        <div>
          <FormLabel>День рождения</FormLabel>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <FormField
              control={form.control}
              name="birthday_day"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input type="number" placeholder="День" min={1} max={31} {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="birthday_month"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input type="number" placeholder="Месяц" min={1} max={12} {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="birthday_year"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input type="number" placeholder="Год" min={1900} max={2100} {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Additional Info */}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="occupation"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Занятость</FormLabel>
                <FormControl>
                  <Input placeholder="Developer at Google" {...field} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Город</FormLabel>
                <FormControl>
                  <Input placeholder="Алматы" {...field} />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* Communication Style */}
        <FormField
          control={form.control}
          name="communication_style"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Стиль общения</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {communicationOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />

        {/* Auto Reply */}
        <div className="rounded-lg border p-4">
          <div className="flex items-center justify-between">
            <div>
              <FormLabel>Автоответ</FormLabel>
              <FormDescription>AI будет помогать с ответами</FormDescription>
            </div>
            <FormField
              control={form.control}
              name="auto_reply_enabled"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          {form.watch("auto_reply_enabled") && (
            <FormField
              control={form.control}
              name="auto_reply_mode"
              render={({ field }) => (
                <FormItem className="mt-4">
                  <FormLabel>Режим автоответа</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="prompter">Подсказки</SelectItem>
                      <SelectItem value="auto">Автоматически</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Подсказки — AI предлагает ответ, вы подтверждаете.
                    Автоматически — AI отвечает сам.
                  </FormDescription>
                </FormItem>
              )}
            />
          )}
        </div>

        {/* Notes */}
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Заметки</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Дополнительная информация о контакте..."
                  rows={3}
                  {...field}
                />
              </FormControl>
            </FormItem>
          )}
        />

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Отмена
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
            {contact ? "Сохранить" : "Создать"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
