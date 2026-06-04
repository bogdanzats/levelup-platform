import Link from "next/link"
import { Plus } from "lucide-react"
import { getExercisesAction } from "@/app/actions/admin"
import ExerciseTable from "@/components/admin/ExerciseTable"

export default async function AdminExercisesPage() {
  const exercises = await getExercisesAction()

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Exercises</h1>
          <p className="text-muted-foreground text-sm mt-1">{exercises.length} total exercises</p>
        </div>
        <Link
          href="/admin/exercises/new"
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
        >
          <Plus size={16} /> Add Exercise
        </Link>
      </div>
      <ExerciseTable initialExercises={exercises} />
    </div>
  )
}
