import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import ContentBlockForm from "@/components/admin/ContentBlockForm"

export default async function EditContentBlockPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const block = await prisma.contentBlock.findUnique({ where: { id } })
  if (!block) notFound()

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">Edit Content Block</h1>
      <ContentBlockForm
        initial={{
          id: block.id,
          lessonSlug: block.lessonSlug,
          sectionId: block.sectionId,
          order: block.order,
          title: block.title ?? undefined,
          body: block.body,
        }}
      />
    </div>
  )
}
