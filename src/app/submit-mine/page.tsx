import { SubmitMineForm } from "@/components/mines/SubmitMineForm"

export const metadata = { title: "Submit Mine | OreDesk" }

export default function SubmitMinePage() {
  return (
    <main className="obsidian-scene min-h-screen text-white">
      <div className="mx-auto w-full max-w-4xl px-4 py-12 animate-fadeInUp">
      <h1 className="font-mega text-3xl text-white sm:text-4xl">List Your Mine</h1>
      <p className="mt-2 max-w-2xl text-white/60">
        Submit your mine for verification. Our team reviews all listings before they go
        live. Ensure your DMPR number is accurate.
      </p>
      <div className="mt-8">
        <SubmitMineForm />
      </div>
      </div>
    </main>
  )
}
