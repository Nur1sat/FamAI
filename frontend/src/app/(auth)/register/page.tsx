"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Eye, EyeOff, UserPlus, Loader2, Zap } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { useAuthStore } from "@/stores/auth-store"
import { ROUTES } from "@/lib/constants"

const registerSchema = z.object({
  name: z
    .string()
    .min(1, "Имя обязательно")
    .min(2, "Минимум 2 символа")
    .max(100, "Максимум 100 символов"),
  email: z
    .string()
    .min(1, "Email обязателен")
    .email("Введите корректный email"),
  phone: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^\+[1-9]\d{1,14}$/.test(val),
      "Формат: +77771234567"
    ),
  password: z
    .string()
    .min(1, "Пароль обязателен")
    .min(8, "Минимум 8 символов")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Должен содержать цифру, строчную и заглавную буквы"
    ),
  confirmPassword: z.string().min(1, "Подтвердите пароль"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Пароли не совпадают",
  path: ["confirmPassword"],
})

type RegisterFormData = z.infer<typeof registerSchema>

// Тестовые данные для быстрого заполнения
const TEST_USERS = [
  {
    name: "Иван Петров",
    email: "ivan@test.com",
    phone: "+77771234567",
    password: "Test1234!",
  },
  {
    name: "Мария Сидорова",
    email: "maria@test.com",
    phone: "+77779876543",
    password: "Demo5678!",
  },
]

export default function RegisterPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  
  const register = useAuthStore((state) => state.register)
  const isLoading = useAuthStore((state) => state.isLoading)
  const error = useAuthStore((state) => state.error)
  const clearError = useAuthStore((state) => state.clearError)

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  })

  // Быстрое заполнение тестовыми данными
  function fillTestData(index: number) {
    const user = TEST_USERS[index]
    if (user) {
      form.setValue("name", user.name)
      form.setValue("email", user.email)
      form.setValue("phone", user.phone)
      form.setValue("password", user.password)
      form.setValue("confirmPassword", user.password)
      clearError()
    }
  }

  async function onSubmit(data: RegisterFormData) {
    clearError()
    const success = await register({
      name: data.name,
      email: data.email,
      password: data.password,
      phone: data.phone || undefined,
    })
    if (success) {
      router.push(ROUTES.LOGIN)
    }
  }

  return (
    <Card className="border-slate-800/50 bg-slate-900/80 shadow-2xl backdrop-blur-xl">
      <CardHeader className="space-y-2 text-center">
        <div className="mx-auto mb-2 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-lg shadow-violet-500/25">
          <UserPlus className="size-7 text-white" />
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight text-white">
          Создать аккаунт
        </CardTitle>
        <CardDescription className="text-slate-400">
          Зарегистрируйтесь в FamAI
        </CardDescription>
      </CardHeader>

      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-300">Имя</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="text"
                      placeholder="Иван Иванов"
                      autoComplete="name"
                      disabled={isLoading}
                      className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500 focus-visible:border-violet-500 focus-visible:ring-violet-500/20"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-300">Email</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      disabled={isLoading}
                      className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500 focus-visible:border-violet-500 focus-visible:ring-violet-500/20"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-300">
                    Телефон{" "}
                    <span className="text-slate-500">(необязательно)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="tel"
                      placeholder="+77771234567"
                      autoComplete="tel"
                      disabled={isLoading}
                      className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500 focus-visible:border-violet-500 focus-visible:ring-violet-500/20"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-300">Пароль</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        autoComplete="new-password"
                        disabled={isLoading}
                        className="border-slate-700 bg-slate-800/50 pr-10 text-white placeholder:text-slate-500 focus-visible:border-violet-500 focus-visible:ring-violet-500/20"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:bg-slate-700 hover:text-white"
                        onClick={() => setShowPassword(!showPassword)}
                        tabIndex={-1}
                      >
                        {showPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-300">
                    Подтвердите пароль
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="••••••••"
                        autoComplete="new-password"
                        disabled={isLoading}
                        className="border-slate-700 bg-slate-800/50 pr-10 text-white placeholder:text-slate-500 focus-visible:border-violet-500 focus-visible:ring-violet-500/20"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:bg-slate-700 hover:text-white"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        tabIndex={-1}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 font-medium text-white shadow-lg shadow-violet-500/25 transition-all hover:from-violet-500 hover:to-fuchsia-500 hover:shadow-violet-500/40"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Регистрация...
                </>
              ) : (
                "Зарегистрироваться"
              )}
            </Button>

            {/* Кнопки быстрого заполнения для разработки */}
            {process.env.NODE_ENV === "development" && (
              <div className="space-y-2 rounded-lg border border-dashed border-slate-700 p-3">
                <p className="text-center text-xs text-slate-500">
                  <Zap className="mr-1 inline size-3" />
                  Быстрое заполнение (dev)
                </p>
                <div className="flex gap-2">
                  {TEST_USERS.map((user, index) => (
                    <Button
                      key={index}
                      type="button"
                      variant="outline"
                      size="sm"
                      className="flex-1 border-slate-700 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
                      onClick={() => fillTestData(index)}
                    >
                      {user.name.split(" ")[0]}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </form>
        </Form>
      </CardContent>

      <CardFooter className="flex justify-center border-t border-slate-800 pt-6">
        <p className="text-sm text-slate-400">
          Уже есть аккаунт?{" "}
          <Link
            href={ROUTES.LOGIN}
            className="font-medium text-violet-400 transition-colors hover:text-violet-300"
          >
            Войти
          </Link>
        </p>
      </CardFooter>
    </Card>
  )
}
