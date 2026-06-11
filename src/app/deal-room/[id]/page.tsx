import { DealRoom } from "@/components/deal-room/DealRoom"

export const metadata = { title: "Deal Room | OreDesk" }

export default async function DealRoomPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 animate-fadeInUp bg-obsidian text-white">
      <DealRoom id={id} />
    </main>
  )
}
