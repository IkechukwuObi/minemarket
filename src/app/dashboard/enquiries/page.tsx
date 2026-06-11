import { SAMPLE_ENQUIRIES } from "@/lib/sample-data"
import { formatDate, cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export const metadata = { title: "Enquiries | OreDesk" }

const STATUS_STYLES: Record<string, string> = {
  unread: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/25",
  read: "bg-blue-500/15 text-blue-300 ring-1 ring-blue-500/25",
  responded: "bg-green-500/15 text-green-300 ring-1 ring-green-500/25",
}

export default function DashboardEnquiriesPage() {
  return (
    <div>
      <h1 className="font-mega text-3xl text-white">Enquiries</h1>
      <p className="mt-1 text-white/60">Buyer enquiries received for your listings.</p>

      <div className="mt-6 overflow-x-auto rounded-xl border border-white/10 bg-obsidian-2">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead className="text-white/40">Buyer</TableHead>
              <TableHead className="text-white/40">Company</TableHead>
              <TableHead className="text-white/40">Mineral</TableHead>
              <TableHead className="text-right text-white/40">Volume (t)</TableHead>
              <TableHead className="text-white/40">Country</TableHead>
              <TableHead className="text-white/40">Status</TableHead>
              <TableHead className="text-white/40">Received</TableHead>
              <TableHead className="text-right text-white/40">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {SAMPLE_ENQUIRIES.map((e) => (
              <TableRow key={e.id} className="border-white/10 hover:bg-white/5">
                <TableCell className="font-medium text-white">{e.buyer_name}</TableCell>
                <TableCell className="text-white/60">{e.buyer_company}</TableCell>
                <TableCell className="text-white/80">{e.mineral}</TableCell>
                <TableCell className="text-right text-white/80">{e.volume.toLocaleString("en-ZA").replace(/,/g, " ")}</TableCell>
                <TableCell className="text-white/60">{e.country}</TableCell>
                <TableCell>
                  <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium capitalize", STATUS_STYLES[e.status])}>
                    {e.status}
                  </span>
                </TableCell>
                <TableCell className="text-white/45">{formatDate(e.enquired_at)}</TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="outline" className="border-white/15 bg-transparent text-white hover:bg-white/5 hover:text-white">Respond</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
