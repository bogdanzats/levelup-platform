import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import ExerciseForm from "@/components/admin/ExerciseForm"
import type { ExerciseType } from "@prisma/client"

export default async function EditExercisePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const exercise = await prisma.exercise.findUnique({ where: { id } })
  if (!exercise) notFound()

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">Edit Exercise</h1>
      <ExerciseForm
        initial={{
          id: exercise.id,
          lessonSlug: exercise.lessonSlug,
          sectionId: exercise.sectionId,
          type: exercise.type as ExerciseType,
          order: exercise.order,
          task: exercise.task,
          hintText: exercise.hintText,
          xpReward: exercise.xpReward,
          content: exercise.content as Record<string, unknown>,
        }}
      />
    </div>
  )
}
