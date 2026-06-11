import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-obsidian text-white">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[220px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <DashboardSidebar />
        </aside>
        <div className="min-w-0 animate-fadeInUp">{children}</div>
      </div>
    </div>
  )
}
