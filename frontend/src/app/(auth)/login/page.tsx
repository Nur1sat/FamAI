"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Eye, EyeOff, LogIn, Loader2, Zap } from "lucide-react"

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

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email обязателен")
    .email("Введите корректный email"),
  password: z
    .string()
    .min(1, "Пароль обязателен")
    .min(6, "Минимум 6 символов"),
})

type LoginFormData = z.infer<typeof loginSchema>

// Тестовые данные для быстрого входа
const TEST_CREDENTIALS = [
  { email: "ivan@test.com", password: "Test1234!", label: "Иван" },
  { email: "maria@test.com", password: "Demo5678!", label: "Мария" },
  { email: "demo@famai.app", password: "Demo1234!", label: "Демо" },
]

export default function LoginPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  
  const login = useAuthStore((state) => state.login)
  const isLoading = useAuthStore((state) => state.isLoading)
  const error = useAuthStore((state) => state.error)
  const clearError = useAuthStore((state) => state.clearError)

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  // Быстрое заполнение тестовыми данными
  function fillTestData(index: number) {
    const cred = TEST_CREDENTIALS[index]
    if (cred) {
      form.setValue("email", cred.email)
      form.setValue("password", cred.password)
      clearError()
    }
  }

  async function onSubmit(data: LoginFormData) {
    clearError()
    const success = await login(data)
    if (success) {
      router.push(ROUTES.HOME)
    }
  }

  return (
    <Card className="border-slate-800/50 bg-slate-900/80 shadow-2xl backdrop-blur-xl">
      <CardHeader className="space-y-2 text-center">
        <div className="mx-auto mb-2 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/25">
          <LogIn className="size-7 text-white" />
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight text-white">
          Добро пожаловать
        </CardTitle>
        <CardDescription className="text-slate-400">
          Войдите в свой аккаунт FamAI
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
                      className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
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
                        autoComplete="current-password"
                        disabled={isLoading}
                        className="border-slate-700 bg-slate-800/50 pr-10 text-white placeholder:text-slate-500 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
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

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 font-medium text-white shadow-lg shadow-indigo-500/25 transition-all hover:from-indigo-500 hover:to-violet-500 hover:shadow-indigo-500/40"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Вход...
                </>
              ) : (
                "Войти"
              )}
            </Button>

            {/* Кнопки быстрого входа для разработки */}
            {process.env.NODE_ENV === "development" && (
              <div className="space-y-2 rounded-lg border border-dashed border-slate-700 p-3">
                <p className="text-center text-xs text-slate-500">
                  <Zap className="mr-1 inline size-3" />
                  Быстрый вход (dev)
                </p>
                <div className="flex gap-2">
                  {TEST_CREDENTIALS.map((cred, index) => (
                    <Button
                      key={index}
                      type="button"
                      variant="outline"
                      size="sm"
                      className="flex-1 border-slate-700 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
                      onClick={() => fillTestData(index)}
                    >
                      {cred.label}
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
          Нет аккаунта?{" "}
          <Link
            href={ROUTES.REGISTER}
            className="font-medium text-indigo-400 transition-colors hover:text-indigo-300"
          >
            Зарегистрироваться
          </Link>
        </p>
      </CardFooter>
    </Card>
  )
}
