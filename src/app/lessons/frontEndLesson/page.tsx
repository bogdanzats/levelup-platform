export const dynamic = "force-dynamic"

import { prisma } from "@/lib/prisma"
import { lessons } from "@/config/lessonSections"
import LessonPageClient, {
  type ExerciseBlock,
  type TextBlock,
  type SectionBlock,
  type SectionWithExercises,
} from "@/components/LessonPageClient"

export default async function FrontEndLessonPage() {
  const lessonConfig = lessons.find((l) => l.slug === "frontEndLesson")!

  const [dbExercises, dbBlocks] = await Promise.all([
    prisma.exercise.findMany({
      where: { lessonSlug: "frontEndLesson" },
      orderBy: { order: "asc" },
    }),
    prisma.contentBlock.findMany({
      where: { lessonSlug: "frontEndLesson" },
      orderBy: { order: "asc" },
    }),
  ])

  const sections: SectionWithExercises[] = lessonConfig.sections.map((section) => {
    const exerciseBlocks: ExerciseBlock[] = dbExercises
      .filter((ex) => ex.sectionId === section.id)
      .map((ex) => {
        const c = ex.content as Record<string, unknown>
        if (ex.type === "BUG_FIX") {
          return {
            kind: "exercise",
            order: ex.order,
            id: ex.id,
            type: "BUG_FIX",
            task: ex.task,
            hintText: ex.hintText,
            xpReward: ex.xpReward,
            initialCode: (c.initialCode as string) ?? "",
            correctCode: (c.correctCode as string) ?? "",
          } satisfies ExerciseBlock
        }
        if (ex.type === "DRAG_DROP") {
          return {
            kind: "exercise",
            order: ex.order,
            id: ex.id,
            type: "DRAG_DROP",
            task: ex.task,
            hintText: ex.hintText,
            xpReward: ex.xpReward,
            template: (c.template as string) ?? "",
            blanks: (c.blanks as { id: string; answer: string }[]) ?? [],
            options: (c.options as string[]) ?? [],
          } satisfies ExerciseBlock
        }
        if (ex.type === "GAME") {
          return {
            kind: "exercise",
            order: ex.order,
            id: ex.id,
            type: "GAME",
            task: ex.task,
            hintText: ex.hintText,
            xpReward: ex.xpReward,
            questions: (c.questions as { question: string; code?: string; options: [string, string, string, string]; correct: number }[]) ?? [],
          } satisfies ExerciseBlock
        }
        return {
          kind: "exercise",
          order: ex.order,
          id: ex.id,
          type: "PROJECT",
          task: ex.task,
        } satisfies ExerciseBlock
      })

    const textBlocks: TextBlock[] = dbBlocks
      .filter((b) => b.sectionId === section.id)
      .map((b) => ({
        kind: "text",
        id: b.id,
        order: b.order,
        title: b.title ?? undefined,
        body: b.body,
      }))

    const blocks: SectionBlock[] = [...exerciseBlocks, ...textBlocks].sort(
      (a, b) => a.order - b.order
    )

    return { ...section, blocks }
  })

  return (
    <LessonPageClient
      sections={sections}
      levelLabel="Level 1"
      goalText="By the end of this level, you will have a polished frontend project with modern tooling and animations."
      courseFlowText="Each topic is built to follow the previous one, so you can move from markup to styling to interactive apps naturally."
    />
  )
}
