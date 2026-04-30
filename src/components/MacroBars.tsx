import { motion } from 'framer-motion'
import { AnimatedNumber } from './ui/AnimatedNumber'

interface MacroBarProps {
  label: string
  consumed: number
  target: number
  color: string
  unit?: string
}

function MacroBar({ label, consumed, target, color, unit = 'g' }: MacroBarProps) {
  const pct = target > 0 ? Math.min((consumed / target) * 100, 100) : 0

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-text-primary">{label}</span>
        <span className="text-sm text-text-muted">
          <AnimatedNumber value={consumed} decimals={0} suffix={unit} className="text-text-primary font-medium" />
          {' / '}{target}{unit}
        </span>
      </div>
      <div className="h-2.5 bg-surface-2 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
        />
      </div>
    </div>
  )
}

interface Props {
  protein: number
  carbs: number
  fat: number
  targetProtein: number
  targetCarbs: number
  targetFat: number
}

export function MacroBars({ protein, carbs, fat, targetProtein, targetCarbs, targetFat }: Props) {
  return (
    <div className="space-y-4">
      <MacroBar label="Protein" consumed={protein} target={targetProtein} color="linear-gradient(90deg, #6c63ff, #9b93ff)" />
      <MacroBar label="Carbs" consumed={carbs} target={targetCarbs} color="linear-gradient(90deg, #00d4aa, #00f5c8)" />
      <MacroBar label="Fat" consumed={fat} target={targetFat} color="linear-gradient(90deg, #f59e0b, #fbbf24)" />
    </div>
  )
}
