import { LoginForm } from "@/components/auth/LoginForm"

export const metadata = { title: "Log In | OreDesk" }

export default function LoginPage() {
  return (
    <main className="obsidian-scene flex flex-1 flex-col items-center justify-center px-4 py-16 text-white">
      <div className="glass-dark w-full max-w-md rounded-2xl p-8 animate-fadeInUp">
        <h1 className="font-display text-2xl font-bold text-white">Welcome back</h1>
        <p className="mt-1 text-sm text-white/60">Sign in to your OreDesk account.</p>
        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
    </main>
  )
}
