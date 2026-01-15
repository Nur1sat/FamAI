import type { ReactNode } from "react"

interface AuthLayoutProps {
  children: ReactNode
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      {/* Декоративные элементы фона */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -left-[10%] top-[20%] size-[500px] rounded-full bg-indigo-600/10 blur-[100px]" />
        <div className="absolute -right-[5%] bottom-[10%] size-[400px] rounded-full bg-violet-600/10 blur-[80px]" />
        <div className="absolute left-[30%] top-[5%] size-[300px] rounded-full bg-cyan-600/5 blur-[60px]" />
      </div>

      {/* Сетка */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: "50px 50px",
        }}
      />

      {/* Контент */}
      <div className="relative z-10 w-full max-w-md px-4">{children}</div>

      {/* Футер */}
      <footer className="absolute bottom-4 text-center text-sm text-slate-500">
        <p>© 2026 FamAI. Все права защищены.</p>
      </footer>
    </div>
  )
}
