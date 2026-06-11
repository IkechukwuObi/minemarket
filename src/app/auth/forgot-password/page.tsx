import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm"

export const metadata = { title: "Reset Password | OreDesk" }

export default function ForgotPasswordPage() {
  return (
    <main className="obsidian-scene flex flex-1 flex-col items-center justify-center px-4 py-16 text-white">
      <div className="glass-dark w-full max-w-md rounded-2xl p-8 animate-fadeInUp">
        <h1 className="font-display text-2xl font-bold text-white">Reset your password</h1>
        <p className="mt-1 text-sm text-white/60">
          Enter your email and we&apos;ll send you a reset link.
        </p>
        <div className="mt-6">
          <ForgotPasswordForm />
        </div>
      </div>
    </main>
  )
}
