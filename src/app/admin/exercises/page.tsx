import Link from "next/link"
import { Plus } from "lucide-react"
import { getExercisesAction } from "@/app/actions/admin"
import ExerciseTable from "@/components/admin/ExerciseTable"

export default async function AdminExercisesPage() {
  const exercises = await getExercisesAction()

  return (
    <div>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="font-mono text-xs text-orange-500">{"// exercises"}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">Exercises</h1>
          <p className="mt-1 font-mono text-sm text-muted-foreground tabular-nums">{exercises.length} total</p>
        </div>
        <Link
          href="/admin/exercises/new"
          className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_24px_-10px_rgba(249,115,22,0.6)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-orange-600 active:scale-[0.98]"
        >
          <Plus size={16} /> Add Exercise
        </Link>
      </div>
      <ExerciseTable initialExercises={exercises} />
    </div>
  )
}
