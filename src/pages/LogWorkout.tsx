import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Flame, Check, Loader2 } from 'lucide-react'
import { useAnalyseWorkout, useCreateWorkout } from '../hooks/useWorkouts'
import type { WorkoutType, Intensity, WorkoutAnalyseResult } from '../types'
import toast from 'react-hot-toast'
import { clsx } from 'clsx'

const WORKOUT_TYPES: { value: WorkoutType; label: string; emoji: string; desc: string }[] = [
  { value: 'cardio', label: 'Cardio', emoji: '🏃', desc: 'Running, cycling, swimming' },
  { value: 'strength', label: 'Strength', emoji: '💪', desc: 'Weights, resistance training' },
  { value: 'yoga', label: 'Yoga', emoji: '🧘', desc: 'Yoga, pilates, stretching' },
  { value: 'sports', label: 'Sports', emoji: '⚽', desc: 'Team sports, court games' },
  { value: 'other', label: 'Other', emoji: '🏋️', desc: 'Any other activity' },
]

const INTENSITY_OPTIONS: { value: Intensity; label: string; desc: string; color: string }[] = [
  { value: 'low', label: 'Low', desc: 'Easy, could hold conversation', color: 'border-secondary/60 bg-secondary/10 text-secondary' },
  { value: 'medium', label: 'Medium', desc: 'Moderate effort, slightly breathless', color: 'border-amber/60 bg-amber/10 text-amber' },
  { value: 'high', label: 'High', desc: 'Hard, difficult to speak', color: 'border-accent/60 bg-accent/10 text-accent' },
]

export function LogWorkout() {
  const [workoutType, setWorkoutType] = useState<WorkoutType>('cardio')
  const [description, setDescription] = useState('')
  const [duration, setDuration] = useState(30)
  const [intensity, setIntensity] = useState<Intensity>('medium')
  const [result, setResult] = useState<WorkoutAnalyseResult | null>(null)
  const [editedCalories, setEditedCalories] = useState(0)

  const navigate = useNavigate()
  const { mutate: analyseWorkout, isPending: analysing } = useAnalyseWorkout()
  const { mutate: createWorkout, isPending: saving } = useCreateWorkout()

  const handleAnalyse = () => {
    if (!description.trim()) return toast.error('Describe your workout first')
    analyseWorkout({ workout_type: workoutType, description, duration_minutes: duration, intensity }, {
      onSuccess: (r) => { setResult(r); setEditedCalories(r.calories_burned) },
      onError: () => toast.error('Analysis failed'),
    })
  }

  const handleSave = () => {
    if (!result) return
    createWorkout({
      workout_type: workoutType,
      description,
      duration_minutes: duration,
      intensity,
      calories_burned: editedCalories,
    } as any, {
      onSuccess: () => { toast.success('Workout logged!'); navigate('/dashboard') },
      onError: () => toast.error('Failed to save'),
    })
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="page-header">Log a Workout</h1>
        <p className="text-text-muted mt-1">AI estimates your calorie burn based on your activity</p>
      </div>

      {/* Workout type */}
      <div className="glass-card p-5">
        <p className="font-semibold text-text-primary mb-4">Workout Type</p>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {WORKOUT_TYPES.map((type) => (
            <motion.button
              key={type.value}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setWorkoutType(type.value)}
              className={clsx(
                'flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition-all',
                workoutType === type.value
                  ? 'border-primary/60 bg-primary/10'
                  : 'border-white/10 hover:border-white/20'
              )}
            >
              <span className="text-2xl">{type.emoji}</span>
              <span className="text-xs font-medium text-text-primary">{type.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Details */}
      <div className="glass-card p-5 space-y-5">
        <div>
          <label className="label">Describe your workout</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. 5km run at a steady pace, 3 sets of squats and bench press..."
            rows={3}
            className="input-field resize-none"
          />
        </div>

        <div>
          <label className="label">Duration: {duration} minutes</label>
          <input
            type="range"
            min={5}
            max={180}
            step={5}
            value={duration}
            onChange={(e) => setDuration(parseInt(e.target.value))}
            className="w-full accent-primary h-2 bg-surface-2 rounded-full appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-text-muted mt-1">
            <span>5 min</span>
            <span>180 min</span>
          </div>
        </div>

        <div>
          <label className="label">Intensity</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {INTENSITY_OPTIONS.map((opt) => (
              <motion.button
                key={opt.value}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setIntensity(opt.value)}
                className={clsx(
                  'p-3 rounded-xl border text-left transition-all',
                  intensity === opt.value ? opt.color : 'border-white/10 hover:border-white/20'
                )}
              >
                <p className="font-medium text-sm">{opt.label}</p>
                <p className="text-xs opacity-70 mt-0.5">{opt.desc}</p>
              </motion.button>
            ))}
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleAnalyse}
          disabled={analysing || !description.trim()}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {analysing ? <><Loader2 size={16} className="animate-spin" /> Estimating...</> : '🔥 Estimate Calories'}
        </motion.button>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 border border-secondary/30"
          >
            <h3 className="font-semibold text-text-primary mb-4">Estimated Burn</h3>

            <div className="flex items-center gap-4 mb-4">
              <div className="flex-1 bg-surface-2 rounded-xl p-4 text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Flame size={20} className="text-accent" />
                  <input
                    type="number"
                    value={editedCalories}
                    onChange={(e) => setEditedCalories(parseInt(e.target.value) || 0)}
                    className="font-heading font-bold text-3xl text-accent bg-transparent w-24 text-center border-0 outline-none"
                  />
                </div>
                <p className="text-text-muted text-sm">kcal burned</p>
              </div>
              <div className="flex-1 bg-surface-2 rounded-xl p-4 text-center">
                <p className="font-heading font-bold text-3xl text-primary">{result.met_value.toFixed(1)}</p>
                <p className="text-text-muted text-sm">MET value</p>
              </div>
            </div>

            <p className="text-text-muted text-sm italic mb-4">{result.notes}</p>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSave}
              disabled={saving}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : <><Check size={16} /> Save Workout</>}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
