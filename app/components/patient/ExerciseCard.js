export default function ExerciseCard({ exercise }) {
  return (
    <div className="border rounded-md p-3 flex items-center justify-between">
      <div>
        <div className="font-medium">{exercise.name}</div>
        <div className="text-sm text-gray-500">Sets: {exercise.sets} • Reps: {exercise.reps}</div>
      </div>
      <div>
        <a href="/patient/trainer" className="px-3 py-1 rounded bg-accent text-white text-sm">Start</a>
      </div>
    </div>
  )
}

