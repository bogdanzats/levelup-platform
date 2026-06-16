import Link from "next/link"
import { Plus } from "lucide-react"
import { getContentBlocksAction } from "@/app/actions/admin"
import ContentBlockTable from "@/components/admin/ContentBlockTable"

export default async function AdminContentBlocksPage() {
  const blocks = await getContentBlocksAction()

  return (
    <div>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="font-mono text-xs text-orange-500">{"// content blocks"}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">Content Blocks</h1>
          <p className="mt-1 font-mono text-sm text-muted-foreground tabular-nums">{blocks.length} total</p>
        </div>
        <Link
          href="/admin/content-blocks/new"
          className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_24px_-10px_rgba(249,115,22,0.6)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-orange-600 active:scale-[0.98]"
        >
          <Plus size={16} /> Add Block
        </Link>
      </div>
      <ContentBlockTable initialBlocks={blocks} />
    </div>
  )
}
