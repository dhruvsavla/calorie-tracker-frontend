import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Zap, ArrowRight, ArrowLeft, Check } from 'lucide-react'
import { useRegister } from '../hooks/useAuth'
import { NutritionPlan } from '../types'
import { AnimatedNumber } from '../components/ui/AnimatedNumber'
import toast from 'react-hot-toast'

const step1Schema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  age: z.number({ coerce: true }).min(13).max(120),
  sex: z.enum(['male', 'female', 'other']),
  height_cm: z.number({ coerce: true }).min(50).max(300),
  weight_kg: z.number({ coerce: true }).min(20).max(500),
})

const step2Schema = z.object({
  activity_level: z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']),
  dietary_restrictions: z.string().optional(),
  allergies: z.string().optional(),
  medical_notes: z.string().optional(),
})

const step3Schema = z.object({
  goal: z.enum(['lose_weight', 'maintain', 'gain_muscle']),
  goal_pace: z.enum(['slow', 'moderate', 'fast']),
  target_weight_kg: z.number({ coerce: true }).optional(),
  weekly_report_enabled: z.boolean().default(true),
})

type Step1 = z.infer<typeof step1Schema>
type Step2 = z.infer<typeof step2Schema>
type Step3 = z.infer<typeof step3Schema>

const ACTIVITY_OPTIONS = [
  { value: 'sedentary', label: 'Sedentary', desc: 'Little or no exercise, desk job', emoji: '🪑' },
  { value: 'light', label: 'Light', desc: '1-3 days/week exercise', emoji: '🚶' },
  { value: 'moderate', label: 'Moderate', desc: '3-5 days/week exercise', emoji: '🏃' },
  { value: 'active', label: 'Active', desc: '6-7 days/week exercise', emoji: '💪' },
  { value: 'very_active', label: 'Very Active', desc: 'Physical job or 2x daily', emoji: '🔥' },
]

const GOAL_OPTIONS = [
  { value: 'lose_weight', label: 'Lose Weight', desc: 'Burn fat, get leaner', emoji: '📉' },
  { value: 'maintain', label: 'Maintain', desc: 'Stay at current weight', emoji: '⚖️' },
  { value: 'gain_muscle', label: 'Build Muscle', desc: 'Get stronger, bulk up', emoji: '💪' },
]

const PACE_OPTIONS = [
  { value: 'slow', label: 'Gentle', desc: '0.25 kg/week', emoji: '🐢' },
  { value: 'moderate', label: 'Steady', desc: '0.5 kg/week', emoji: '🎯' },
  { value: 'fast', label: 'Aggressive', desc: '1 kg/week', emoji: '🚀' },
]

export function Register() {
  const [step, setStep] = useState(1)
  const [showPassword, setShowPassword] = useState(false)
  const [planData, setPlanData] = useState<NutritionPlan | null>(null)
  const [formData, setFormData] = useState<Partial<Step1 & Step2 & Step3>>({})

  const navigate = useNavigate()
  const { mutate: register, isPending } = useRegister()

  const form1 = useForm<Step1>({ resolver: zodResolver(step1Schema) })
  const form2 = useForm<Step2>({ resolver: zodResolver(step2Schema) })
  const form3 = useForm<Step3>({ resolver: zodResolver(step3Schema), defaultValues: { weekly_report_enabled: true } })

  const onStep1 = (data: Step1) => {
    setFormData((f) => ({ ...f, ...data }))
    setStep(2)
  }

  const onStep2 = (data: Step2) => {
    setFormData((f) => ({ ...f, ...data }))
    setStep(3)
  }

  const onStep3 = (data: Step3) => {
    const all = { ...formData, ...data }
    register(all, {
      onSuccess: (res) => {
        setPlanData(res.nutrition_plan)
        setStep(4)
      },
      onError: (err: any) => {
        toast.error(err?.response?.data?.detail || 'Registration failed')
      },
    })
  }

  const progressPct = ((step - 1) / 3) * 100

  if (step === 4 && planData) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-20 h-20 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-glow"
            >
              <Check size={40} className="text-white" />
            </motion.div>
            <h2 className="font-heading font-bold text-3xl text-text-primary mb-2">Your Plan is Ready! 🎉</h2>
            <p className="text-text-muted">{planData.welcome_message}</p>
          </div>

          <div className="glass-card p-6 mb-6 border border-primary/20">
            <h3 className="font-semibold text-text-primary mb-4">Daily Nutrition Targets</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Calories', value: planData.daily_calories, suffix: ' kcal', color: 'text-secondary' },
                { label: 'Protein', value: planData.protein_g, suffix: 'g', color: 'text-primary' },
                { label: 'Carbs', value: planData.carbs_g, suffix: 'g', color: 'text-secondary' },
                { label: 'Fat', value: planData.fat_g, suffix: 'g', color: 'text-amber' },
              ].map(({ label, value, suffix, color }) => (
                <div key={label} className="bg-surface-2 rounded-xl p-4 text-center">
                  <AnimatedNumber value={value} suffix={suffix} className={`font-heading font-bold text-2xl ${color}`} />
                  <p className="text-text-muted text-sm mt-1">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-5 mb-6">
            <h4 className="text-sm font-medium text-text-muted mb-3">Coach Tips</h4>
            <ul className="space-y-2">
              {planData.tips.map((tip, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="flex items-start gap-2 text-sm text-text-primary"
                >
                  <span className="text-secondary mt-0.5">✓</span>
                  {tip}
                </motion.li>
              ))}
            </ul>
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/dashboard')}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            Go to Dashboard <ArrowRight size={16} />
          </motion.button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-8">
      <div className="w-full max-w-lg">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
              <Zap size={20} className="text-white" />
            </div>
            <span className="font-heading font-bold text-xl text-text-primary">CalorAI</span>
          </div>

          {/* Progress */}
          <div className="mb-8">
            <div className="flex justify-between text-xs text-text-muted mb-2">
              <span>Step {Math.min(step, 3)} of 3</span>
              <span>{['Personal Info', 'Body & Activity', 'Your Goals'][step - 1]}</span>
            </div>
            <div className="h-1.5 bg-surface-2 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-primary rounded-full"
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="font-heading font-bold text-2xl text-text-primary mb-6">Personal Info</h2>
                <form onSubmit={form1.handleSubmit(onStep1)} className="space-y-4">
                  <div>
                    <label className="label">Full Name</label>
                    <input {...form1.register('full_name')} className="input-field" placeholder="Alex Johnson" />
                    {form1.formState.errors.full_name && <p className="error-text">{form1.formState.errors.full_name.message}</p>}
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <input {...form1.register('email')} type="email" className="input-field" placeholder="you@example.com" />
                    {form1.formState.errors.email && <p className="error-text">{form1.formState.errors.email.message}</p>}
                  </div>
                  <div>
                    <label className="label">Password</label>
                    <div className="relative">
                      <input {...form1.register('password')} type={showPassword ? 'text' : 'password'} className="input-field pr-10" placeholder="••••••••" />
                      <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary">
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {form1.formState.errors.password && <p className="error-text">{form1.formState.errors.password.message}</p>}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="label">Age</label>
                      <input {...form1.register('age')} type="number" className="input-field" placeholder="25" />
                    </div>
                    <div>
                      <label className="label">Biological Sex</label>
                      <select {...form1.register('sex')} className="input-field">
                        <option value="">Select...</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="label">Height (cm)</label>
                      <input {...form1.register('height_cm')} type="number" className="input-field" placeholder="175" />
                    </div>
                    <div>
                      <label className="label">Weight (kg)</label>
                      <input {...form1.register('weight_kg')} type="number" step="0.1" className="input-field" placeholder="70" />
                    </div>
                  </div>
                  <motion.button type="submit" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} className="btn-primary w-full flex items-center justify-center gap-2">
                    Continue <ArrowRight size={16} />
                  </motion.button>
                </form>
                <p className="text-center text-text-muted text-sm mt-4">
                  Already have an account? <Link to="/login" className="text-primary hover:underline">Sign in</Link>
                </p>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="font-heading font-bold text-2xl text-text-primary mb-6">Body & Activity</h2>
                <form onSubmit={form2.handleSubmit(onStep2)} className="space-y-4">
                  <div>
                    <label className="label">Activity Level</label>
                    <div className="space-y-2">
                      {ACTIVITY_OPTIONS.map((opt) => {
                        const selected = form2.watch('activity_level') === opt.value
                        return (
                          <label key={opt.value} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer border transition-all ${selected ? 'border-primary/60 bg-primary/10' : 'glass border-transparent hover:border-primary/30'}`}>
                            <input {...form2.register('activity_level')} type="radio" value={opt.value} className="hidden" />
                            <span className="text-xl">{opt.emoji}</span>
                            <div className="flex-1">
                              <p className="text-text-primary text-sm font-medium">{opt.label}</p>
                              <p className="text-text-muted text-xs">{opt.desc}</p>
                            </div>
                            {selected && <Check size={16} className="text-primary shrink-0" />}
                          </label>
                        )
                      })}
                    </div>
                    {form2.formState.errors.activity_level && <p className="error-text">Please select an activity level</p>}
                  </div>
                  <div>
                    <label className="label">Dietary Restrictions (optional)</label>
                    <input {...form2.register('dietary_restrictions')} className="input-field" placeholder="vegan, gluten-free, none..." />
                  </div>
                  <div>
                    <label className="label">Allergies (optional)</label>
                    <input {...form2.register('allergies')} className="input-field" placeholder="nuts, dairy..." />
                  </div>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep(1)} className="btn-ghost flex items-center gap-1">
                      <ArrowLeft size={16} /> Back
                    </button>
                    <motion.button type="submit" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} className="btn-primary flex-1 flex items-center justify-center gap-2">
                      Continue <ArrowRight size={16} />
                    </motion.button>
                  </div>
                </form>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="font-heading font-bold text-2xl text-text-primary mb-6">Your Goals</h2>
                <form onSubmit={form3.handleSubmit(onStep3)} className="space-y-5">
                  <div>
                    <label className="label">Primary Goal</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {GOAL_OPTIONS.map((opt) => {
                        const selected = form3.watch('goal') === opt.value
                        return (
                          <label key={opt.value} className={`flex flex-col items-center gap-2 p-4 rounded-xl cursor-pointer border transition-all ${selected ? 'border-primary/60 bg-primary/10' : 'border-white/10 glass hover:border-primary/30'}`}>
                            <input {...form3.register('goal')} type="radio" value={opt.value} className="hidden" />
                            <span className="text-2xl">{opt.emoji}</span>
                            <p className="text-text-primary text-xs font-medium text-center">{opt.label}</p>
                            <p className="text-text-muted text-xs text-center">{opt.desc}</p>
                          </label>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="label">Goal Pace</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {PACE_OPTIONS.map((opt) => {
                        const selected = form3.watch('goal_pace') === opt.value
                        return (
                          <label key={opt.value} className={`flex flex-col items-center gap-2 p-3 rounded-xl cursor-pointer border transition-all ${selected ? 'border-secondary/60 bg-secondary/10' : 'border-white/10 glass hover:border-secondary/30'}`}>
                            <input {...form3.register('goal_pace')} type="radio" value={opt.value} className="hidden" />
                            <span className="text-xl">{opt.emoji}</span>
                            <p className="text-text-primary text-xs font-medium">{opt.label}</p>
                            <p className="text-text-muted text-xs">{opt.desc}</p>
                          </label>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="label">Target Weight (kg, optional)</label>
                    <input {...form3.register('target_weight_kg')} type="number" step="0.1" className="input-field" placeholder="65" />
                  </div>

                  <div className="flex items-center gap-3 p-4 glass rounded-xl">
                    <input {...form3.register('weekly_report_enabled')} type="checkbox" id="weekly-report" className="w-4 h-4 accent-primary" defaultChecked />
                    <label htmlFor="weekly-report" className="flex-1 cursor-pointer">
                      <p className="text-text-primary text-sm font-medium">Weekly Email Reports</p>
                      <p className="text-text-muted text-xs">Get a personalized summary every Sunday</p>
                    </label>
                  </div>

                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep(2)} className="btn-ghost flex items-center gap-1">
                      <ArrowLeft size={16} /> Back
                    </button>
                    <motion.button
                      type="submit"
                      disabled={isPending}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      className="btn-primary flex-1 flex items-center justify-center gap-2"
                    >
                      {isPending ? (
                        <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating your plan...</>
                      ) : (
                        <>Create My Plan <ArrowRight size={16} /></>
                      )}
                    </motion.button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}
