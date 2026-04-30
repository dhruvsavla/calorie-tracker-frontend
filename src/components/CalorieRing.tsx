import { motion } from 'framer-motion'
import { AnimatedNumber } from './ui/AnimatedNumber'
import type { MealLog } from '../types'

interface Props {
  consumed: number
  target: number
  burned: number
  meals: MealLog[]
}

const MEAL_COLORS: Record<string, string> = {
  breakfast: '#6c63ff',
  lunch: '#00d4aa',
  dinner: '#f59e0b',
  snack: '#ff6b6b',
}

const R = 90
const CIRCUMFERENCE = 2 * Math.PI * R
const GAP = 4

export function CalorieRing({ consumed, target, burned, meals }: Props) {
  const pct = Math.min(consumed / (target || 2000), 1.2)

  const ringColor = pct > 1.1 ? '#ff6b6b' : pct > 0.85 ? '#f59e0b' : '#00d4aa'

  const mealTotals = meals.reduce<Record<string, number>>((acc, m) => {
    acc[m.meal_type] = (acc[m.meal_type] || 0) + m.calories
    return acc
  }, {})

  const segments = Object.entries(mealTotals).map(([type, cals]) => ({
    type,
    pct: cals / (target || 2000),
    color: MEAL_COLORS[type] || '#888899',
  }))

  let offset = 0
  const segmentData = segments.map((seg) => {
    const len = seg.pct * (CIRCUMFERENCE - GAP * segments.length)
    const d = { ...seg, dashOffset: -(offset + GAP / 2), dashLen: len - GAP }
    offset += len + GAP
    return d
  })

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative w-full max-w-[220px]">
        <svg width="100%" height="100%" viewBox="0 0 220 220" className="drop-shadow-2xl">
          {/* Track */}
          <circle
            cx={110} cy={110} r={R}
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth={18}
          />

          {/* Segments */}
          {segmentData.map((seg) => (
            <motion.circle
              key={seg.type}
              cx={110} cy={110} r={R}
              fill="none"
              stroke={seg.color}
              strokeWidth={18}
              strokeLinecap="round"
              strokeDasharray={`${seg.dashLen} ${CIRCUMFERENCE - seg.dashLen}`}
              strokeDashoffset={seg.dashOffset}
              transform="rotate(-90 110 110)"
              initial={{ strokeDasharray: `0 ${CIRCUMFERENCE}` }}
              animate={{ strokeDasharray: `${seg.dashLen} ${CIRCUMFERENCE - seg.dashLen}` }}
              transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
            />
          ))}

          {/* Glow ring */}
          <motion.circle
            cx={110} cy={110} r={R}
            fill="none"
            stroke={ringColor}
            strokeWidth={2}
            strokeOpacity={0.3}
            strokeDasharray={`${pct * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
            strokeDashoffset={0}
            transform="rotate(-90 110 110)"
            filter="url(#glow)"
            initial={{ strokeDasharray: `0 ${CIRCUMFERENCE}` }}
            animate={{ strokeDasharray: `${Math.min(pct, 1) * CIRCUMFERENCE} ${CIRCUMFERENCE}` }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
          />

          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <AnimatedNumber
            value={consumed}
            className="font-heading font-bold text-4xl text-text-primary"
          />
          <p className="text-text-muted text-sm mt-0.5">of {target?.toLocaleString()} kcal</p>
          {burned > 0 && (
            <p className="text-secondary text-xs mt-1">-{burned} burned</p>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 justify-center">
        {Object.entries(mealTotals).map(([type, cals]) => (
          <div key={type} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: MEAL_COLORS[type] }} />
            <span className="text-xs text-text-muted capitalize">{type}</span>
            <span className="text-xs text-text-primary font-medium">{Math.round(cals)}</span>
          </div>
        ))}
        {meals.length === 0 && (
          <p className="text-text-muted text-xs">Log your first meal to see the breakdown</p>
        )}
      </div>
    </div>
  )
}
