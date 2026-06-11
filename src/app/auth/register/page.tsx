import { RegisterForm } from "@/components/auth/RegisterForm"

export const metadata = { title: "Register | OreDesk" }

export default function RegisterPage() {
  return (
    <main className="obsidian-scene flex flex-1 flex-col items-center justify-center px-4 py-16 text-white">
      <div className="glass-dark w-full max-w-md rounded-2xl p-8 animate-fadeInUp">
        <h1 className="font-display text-2xl font-bold text-white">Create your account</h1>
        <p className="mt-1 text-sm text-white/60">
          Join OreDesk as a mineral buyer or mine operator.
        </p>
        <div className="mt-6">
          <RegisterForm />
        </div>
      </div>
    </main>
  )
}
