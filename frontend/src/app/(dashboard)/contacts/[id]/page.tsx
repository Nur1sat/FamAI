"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft,
  Edit,
  Trash2,
  MessageSquare,
  Phone,
  MapPin,
  Briefcase,
  Calendar,
  Pause,
  Play,
  MoreHorizontal,
  Heart,
  DollarSign,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { WarmthBadge } from "@/components/contacts/warmth-indicator"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { ROUTES } from "@/lib/constants"
import { formatPhone, formatDate } from "@/lib/utils"
import type { Contact } from "@/types"

// Sample contact for development
const sampleContact: Contact = {
  id: "1",
  user_id: "user_1",
  name: "Александр Петров",
  phone: "+77771234567",
  whatsapp_id: "77771234567@s.whatsapp.net",
  avatar_url: undefined,
  tags: ["друг", "одногруппник", "IT", "рыбалка"],
  relationship_type: "friend",
  closeness: "close",
  birthday: { day: 15, month: 3, year: 1995 },
  interests: ["рыбалка", "футбол", "программирование"],
  social_status: "working",
  occupation: "Senior Developer at Google",
  location: { city: "Алматы", district: "Бостандык" },
  family_status: { married: true, has_children: true, children_count: 2 },
  health_notes: "Аллергия на орехи",
  communication_style: "warm",
  taboo_topics: ["политика"],
  warmth: {
    score: 85,
    status: "green",
    last_interaction: new Date().toISOString(),
  },
  debts: [
    {
      id: "debt_1",
      type: "owes_me",
      amount: 5000,
      currency: "KZT",
      description: "За обед",
      date: "2026-01-10T12:00:00Z",
    },
  ],
  auto_reply: { enabled: true, mode: "prompter" },
  ai_learned_style: {
    avg_message_length: 45,
    emoji_frequency: 0.3,
    typical_greetings: ["Привет!", "Салем"],
    tone: "friendly",
  },
  is_fraud: false,
  fraud_suspicion: false,
  is_paused: false,
  notes: "Познакомились на конференции в 2020 году",
  created_at: "2026-01-01T10:00:00Z",
  updated_at: "2026-01-13T10:00:00Z",
}

export default function ContactDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  // TODO: Use real API
  // const { data: contact, isLoading } = useContact(params.id as string)
  const contact = sampleContact
  const isLoading = false

  if (isLoading) {
    return <ContactDetailSkeleton />
  }

  if (!contact) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <p className="text-lg font-medium">Контакт не найден</p>
        <Button asChild className="mt-4">
          <Link href={ROUTES.CONTACTS}>Вернуться к списку</Link>
        </Button>
      </div>
    )
  }

  const initials = contact.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  const birthdayText = contact.birthday
    ? `${contact.birthday.day}.${String(contact.birthday.month).padStart(2, "0")}${
        contact.birthday.year ? `.${contact.birthday.year}` : ""
      }`
    : null

  const handleDelete = async () => {
    // await deleteContact.mutateAsync(contact.id)
    router.push(ROUTES.CONTACTS)
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Back Button */}
      <Button variant="ghost" className="w-fit gap-2" asChild>
        <Link href={ROUTES.CONTACTS}>
          <ArrowLeft className="size-4" />
          Назад к контактам
        </Link>
      </Button>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <Avatar className="size-20">
            <AvatarImage src={contact.avatar_url} />
            <AvatarFallback className="bg-gradient-to-br from-indigo-400 to-violet-500 text-2xl text-white">
              {initials}
            </AvatarFallback>
          </Avatar>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{contact.name}</h1>
              <WarmthBadge status={contact.warmth.status} />
              {contact.is_paused && (
                <Badge variant="secondary">На паузе</Badge>
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Phone className="size-4" />
                {formatPhone(contact.phone)}
              </span>
              {contact.location?.city && (
                <span className="flex items-center gap-1">
                  <MapPin className="size-4" />
                  {contact.location.city}
                </span>
              )}
              {contact.occupation && (
                <span className="flex items-center gap-1">
                  <Briefcase className="size-4" />
                  {contact.occupation}
                </span>
              )}
            </div>

            {contact.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {contact.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <Button asChild>
            <Link href={`${ROUTES.CHATS}?contact=${contact.id}`}>
              <MessageSquare className="mr-2 size-4" />
              Написать
            </Link>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`${ROUTES.CONTACTS}/${contact.id}/edit`}>
                  <Edit className="mr-2 size-4" />
                  Редактировать
                </Link>
              </DropdownMenuItem>
              {contact.is_paused ? (
                <DropdownMenuItem>
                  <Play className="mr-2 size-4" />
                  Возобновить
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem>
                  <Pause className="mr-2 size-4" />
                  Пауза
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setShowDeleteDialog(true)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 size-4" />
                Удалить
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Info */}
        <div className="space-y-6 lg:col-span-2">
          {/* About */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">О контакте</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              {birthdayText && (
                <InfoItem
                  icon={Calendar}
                  label="День рождения"
                  value={birthdayText}
                />
              )}
              {contact.relationship_type && (
                <InfoItem
                  icon={Heart}
                  label="Тип отношений"
                  value={relationshipLabels[contact.relationship_type]}
                />
              )}
              {contact.closeness && (
                <InfoItem
                  icon={Heart}
                  label="Близость"
                  value={closenessLabels[contact.closeness]}
                />
              )}
              {contact.communication_style && (
                <InfoItem
                  icon={MessageSquare}
                  label="Стиль общения"
                  value={styleLabels[contact.communication_style]}
                />
              )}
            </CardContent>
          </Card>

          {/* Interests */}
          {contact.interests && contact.interests.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Интересы</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {contact.interests.map((interest) => (
                    <Badge key={interest} variant="secondary">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notes */}
          {contact.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Заметки</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{contact.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Debts */}
          {contact.debts && contact.debts.length > 0 && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg">Долги</CardTitle>
                <DollarSign className="size-5 text-muted-foreground" />
              </CardHeader>
              <CardContent className="space-y-3">
                {contact.debts.map((debt) => (
                  <div
                    key={debt.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {debt.type === "owes_me" ? "Должен мне" : "Я должен"}
                      </p>
                      <p className="text-xs text-muted-foreground">{debt.description}</p>
                    </div>
                    <p
                      className={`font-semibold ${
                        debt.type === "owes_me" ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {debt.type === "owes_me" ? "+" : "-"}
                      {debt.amount.toLocaleString()} {debt.currency}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* AI Style */}
          {contact.ai_learned_style && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">AI анализ</CardTitle>
                <CardDescription>Изученный стиль общения</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Средняя длина</span>
                  <span>{contact.ai_learned_style.avg_message_length} символов</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Тон</span>
                  <span>{contact.ai_learned_style.tone}</span>
                </div>
                {contact.ai_learned_style.typical_greetings && (
                  <div>
                    <span className="text-muted-foreground">Приветствия:</span>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {contact.ai_learned_style.typical_greetings.map((g) => (
                        <Badge key={g} variant="outline" className="text-xs">
                          {g}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Meta Info */}
          <Card>
            <CardContent className="space-y-2 pt-6 text-xs text-muted-foreground">
              <div className="flex justify-between">
                <span>Создан</span>
                <span>{formatDate(contact.created_at)}</span>
              </div>
              <div className="flex justify-between">
                <span>Обновлён</span>
                <span>{formatDate(contact.updated_at)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Dialog */}
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Удалить контакт?"
        description="Это действие нельзя отменить. Контакт и вся история переписки будут удалены."
        confirmText="Удалить"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  )
}

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
        <Icon className="size-5 text-muted-foreground" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  )
}

function ContactDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <Skeleton className="h-9 w-48" />
      <div className="flex items-start gap-4">
        <Skeleton className="size-20 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Skeleton className="h-48" />
          <Skeleton className="h-32" />
        </div>
        <div className="space-y-6">
          <Skeleton className="h-48" />
          <Skeleton className="h-32" />
        </div>
      </div>
    </div>
  )
}

const relationshipLabels: Record<string, string> = {
  family: "Семья",
  friend: "Друг",
  colleague: "Коллега",
  client: "Клиент",
  business: "Бизнес",
  acquaintance: "Знакомый",
  other: "Другое",
}

const closenessLabels: Record<string, string> = {
  close: "Близкий",
  known: "Знакомый",
  distant: "Далёкий",
}

const styleLabels: Record<string, string> = {
  formal: "Формальный",
  business: "Деловой",
  warm: "Тёплый",
  friendly: "Дружеский",
  casual: "Неформальный",
}
