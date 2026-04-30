import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Zap, ArrowRight } from 'lucide-react'
import { useLogin } from '../hooks/useAuth'
import toast from 'react-hot-toast'

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

type FormData = z.infer<typeof schema>

export function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)
  const { mutate: login, isPending } = useLogin()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = (data: FormData) => {
    login(data, {
      onError: () => {
        setShakeKey((k) => k + 1)
        toast.error('Invalid email or password')
      },
    })
  }

  return (
    <div className="min-h-screen bg-bg flex">
      {/* Form side */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
                <Zap size={20} className="text-white" />
              </div>
              <span className="font-heading font-bold text-xl text-text-primary">CalorAI</span>
            </div>

            <h2 className="font-heading font-bold text-3xl text-text-primary mb-2">Welcome back</h2>
            <p className="text-text-muted mb-8">Sign in to continue your journey</p>

            <AnimatePresence mode="wait">
              <motion.form
                key={shakeKey}
                initial={shakeKey > 0 ? { x: -8 } : { x: 0 }}
                animate={{ x: 0 }}
                transition={shakeKey > 0 ? { type: 'spring', stiffness: 500, damping: 10, duration: 0.4 } : {}}
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-5"
              >
                <div>
                  <label className="label">Email address</label>
                  <input
                    {...register('email')}
                    type="email"
                    placeholder="you@example.com"
                    className="input-field"
                    autoComplete="email"
                  />
                  {errors.email && <p className="error-text">{errors.email.message}</p>}
                </div>

                <div>
                  <label className="label">Password</label>
                  <div className="relative">
                    <input
                      {...register('password')}
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      className="input-field pr-10"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.password && <p className="error-text">{errors.password.message}</p>}
                </div>

                <motion.button
                  type="submit"
                  disabled={isPending}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  {isPending ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>Sign In <ArrowRight size={16} /></>
                  )}
                </motion.button>
              </motion.form>
            </AnimatePresence>

            <p className="text-center text-text-muted text-sm mt-6">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary font-medium hover:underline">
                Create one free
              </Link>
            </p>

            <div className="mt-4 p-3 glass rounded-xl text-center">
              <p className="text-xs text-text-muted">Demo: <span className="text-text-primary">demo@calorai.com</span> / <span className="text-text-primary">demo123</span></p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Visual side */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-surface items-center justify-center">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/20 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-secondary/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="relative z-10 text-center px-12"
        >
          <div className="text-8xl mb-6 animate-float">🥗</div>
          <h3 className="font-heading font-bold text-4xl text-text-primary mb-4">
            Track smarter,<br />
            <span className="gradient-text">live better</span>
          </h3>
          <p className="text-text-muted text-lg max-w-sm">
            AI-powered nutrition tracking that adapts to you. Log meals, track workouts, hit your goals.
          </p>
        </motion.div>
      </div>
    </div>
  )
}
