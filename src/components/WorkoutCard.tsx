import { motion } from 'framer-motion'
import { Trash2, Timer, Flame, Activity } from 'lucide-react'
import type { WorkoutLog } from '../types'
import { clsx } from 'clsx'

const TYPE_ICONS: Record<string, string> = {
  cardio: '🏃',
  strength: '💪',
  yoga: '🧘',
  sports: '⚽',
  other: '🏋️',
}

const INTENSITY_COLORS: Record<string, string> = {
  low: 'text-secondary bg-secondary/10',
  medium: 'text-amber bg-amber/10',
  high: 'text-accent bg-accent/10',
}

interface Props {
  workout: WorkoutLog
  onDelete?: (id: number) => void
}

export function WorkoutCard({ workout, onDelete }: Props) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      className="glass-card p-4 flex items-center gap-4 group"
    >
      <div className="text-2xl">{TYPE_ICONS[workout.workout_type]}</div>

      <div className="flex-1 min-w-0">
        <p className="text-text-primary font-medium text-sm truncate">{workout.description}</p>
        <div className="flex items-center gap-3 mt-1">
          <span className="flex items-center gap-1 text-xs text-text-muted">
            <Timer size={11} />
            {workout.duration_minutes}min
          </span>
          <span className="flex items-center gap-1 text-xs text-text-muted">
            <Flame size={11} className="text-accent" />
            {Math.round(workout.calories_burned)} kcal
          </span>
          <span className={clsx('px-2 py-0.5 rounded text-xs font-medium', INTENSITY_COLORS[workout.intensity])}>
            {workout.intensity}
          </span>
        </div>
      </div>

      {onDelete && (
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onDelete(workout.id)}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-accent/10 text-text-muted hover:text-accent"
        >
          <Trash2 size={14} />
        </motion.button>
      )}
    </motion.div>
  )
}
