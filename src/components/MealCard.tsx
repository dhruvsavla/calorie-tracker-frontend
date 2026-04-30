import { motion } from 'framer-motion'
import { Trash2, Edit2, Flame, Beef, Wheat, Droplets } from 'lucide-react'
import type { MealLog } from '../types'
import { clsx } from 'clsx'

const MEAL_TYPE_COLORS: Record<string, string> = {
  breakfast: 'text-primary bg-primary/10',
  lunch: 'text-secondary bg-secondary/10',
  dinner: 'text-amber bg-amber/10',
  snack: 'text-accent bg-accent/10',
}

interface Props {
  meal: MealLog
  onDelete?: (id: number) => void
  onEdit?: (meal: MealLog) => void
}

export function MealCard({ meal, onDelete, onEdit }: Props) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      className="glass-card p-4 flex items-center gap-4 group"
    >
      <div className={clsx('px-2.5 py-1 rounded-lg text-xs font-semibold uppercase tracking-wide',
        MEAL_TYPE_COLORS[meal.meal_type])}>
        {meal.meal_type}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-text-primary font-medium text-sm truncate">{meal.description}</p>
        <div className="flex items-center gap-3 mt-1">
          <span className="flex items-center gap-1 text-xs text-text-muted">
            <Flame size={11} className="text-accent" />
            {Math.round(meal.calories)} kcal
          </span>
          <span className="flex items-center gap-1 text-xs text-text-muted">
            <Beef size={11} className="text-primary" />
            {meal.protein_g.toFixed(0)}g
          </span>
          <span className="flex items-center gap-1 text-xs text-text-muted">
            <Wheat size={11} className="text-secondary" />
            {meal.carbs_g.toFixed(0)}g
          </span>
          <span className="flex items-center gap-1 text-xs text-text-muted">
            <Droplets size={11} className="text-amber" />
            {meal.fat_g.toFixed(0)}g
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        {onEdit && (
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onEdit(meal)}
            className="p-1.5 rounded-lg hover:bg-white/5 text-text-muted hover:text-text-primary"
          >
            <Edit2 size={14} />
          </motion.button>
        )}
        {onDelete && (
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onDelete(meal.id)}
            className="p-1.5 rounded-lg hover:bg-accent/10 text-text-muted hover:text-accent"
          >
            <Trash2 size={14} />
          </motion.button>
        )}
      </div>
    </motion.div>
  )
}
