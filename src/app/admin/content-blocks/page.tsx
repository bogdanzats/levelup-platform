import Link from "next/link"
import { Plus } from "lucide-react"
import { getContentBlocksAction } from "@/app/actions/admin"
import ContentBlockTable from "@/components/admin/ContentBlockTable"

export default async function AdminContentBlocksPage() {
  const blocks = await getContentBlocksAction()

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Content Blocks</h1>
          <p className="text-muted-foreground text-sm mt-1">{blocks.length} total blocks</p>
        </div>
        <Link
          href="/admin/content-blocks/new"
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
        >
          <Plus size={16} /> Add Block
        </Link>
      </div>
      <ContentBlockTable initialBlocks={blocks} />
    </div>
  )
}
