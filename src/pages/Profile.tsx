import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Lock, RefreshCw, Trash2, Loader2, Check } from 'lucide-react'
import { useMe, useUpdateProfile, useRecalculateTargets, useLogout } from '../hooks/useAuth'
import { useMutation } from '@tanstack/react-query'
import api from '../lib/api'
import { GlassCard } from '../components/ui/GlassCard'
import toast from 'react-hot-toast'

export function Profile() {
  const { data: user } = useMe()
  const { mutate: update, isPending: updating } = useUpdateProfile()
  const { mutate: recalculate, isPending: recalculating } = useRecalculateTargets()
  const logout = useLogout()
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'targets'>('profile')

  const profileForm = useForm({ values: user as any })
  const pwForm = useForm<{ current_password: string; new_password: string; confirm_password: string }>()

  const { mutate: changePassword, isPending: changingPw } = useMutation({
    mutationFn: (body: { current_password: string; new_password: string }) =>
      api.post('/api/user/change-password', body).then((r) => r.data),
    onSuccess: () => { toast.success('Password updated!'); pwForm.reset() },
    onError: (err: any) => toast.error(err?.response?.data?.detail || 'Failed to change password'),
  })

  const { mutate: deleteAccount } = useMutation({
    mutationFn: () => api.delete('/api/user/me'),
    onSuccess: () => { toast.success('Account deleted'); logout() },
  })

  const handleProfileSave = profileForm.handleSubmit((data) => {
    update(data, { onSuccess: () => toast.success('Profile updated!'), onError: () => toast.error('Update failed') })
  })

  const handlePasswordChange = pwForm.handleSubmit((data) => {
    if (data.new_password !== data.confirm_password) return toast.error('Passwords do not match')
    if (data.new_password.length < 8) return toast.error('Password must be at least 8 characters')
    changePassword({ current_password: data.current_password, new_password: data.new_password })
  })

  const handleRecalculate = () => {
    recalculate(undefined, {
      onSuccess: () => toast.success('Targets recalculated!'),
      onError: () => toast.error('Recalculation failed'),
    })
  }

  const tabs = [
    { key: 'profile', label: 'Profile', icon: User },
    { key: 'password', label: 'Security', icon: Lock },
    { key: 'targets', label: 'Targets', icon: RefreshCw },
  ]

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="page-header">Profile & Settings</h1>
        <p className="text-text-muted mt-1">Manage your account and preferences</p>
      </div>

      {/* Avatar header */}
      <GlassCard className="p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-glow text-2xl font-bold text-white">
          {user?.full_name?.charAt(0) ?? '?'}
        </div>
        <div>
          <h2 className="font-heading font-bold text-xl text-text-primary">{user?.full_name}</h2>
          <p className="text-text-muted">{user?.email}</p>
          <p className="text-xs text-text-muted mt-1">
            Goal: <span className="text-primary capitalize">{user?.goal?.replace('_', ' ')}</span> •{' '}
            {user?.daily_calorie_target} kcal/day
          </p>
        </div>
      </GlassCard>

      {/* Tabs */}
      <div className="flex gap-1 p-1 glass rounded-xl">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key as any)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === key ? 'bg-gradient-primary text-white shadow-glow' : 'text-text-muted hover:text-text-primary'}`}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'profile' && (
          <motion.div key="profile" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <GlassCard className="p-6">
              <form onSubmit={handleProfileSave} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Full Name</label>
                    <input {...profileForm.register('full_name')} className="input-field" />
                  </div>
                  <div>
                    <label className="label">Age</label>
                    <input {...profileForm.register('age', { valueAsNumber: true })} type="number" className="input-field" />
                  </div>
                  <div>
                    <label className="label">Height (cm)</label>
                    <input {...profileForm.register('height_cm', { valueAsNumber: true })} type="number" step="0.1" className="input-field" />
                  </div>
                  <div>
                    <label className="label">Weight (kg)</label>
                    <input {...profileForm.register('weight_kg', { valueAsNumber: true })} type="number" step="0.1" className="input-field" />
                  </div>
                  <div>
                    <label className="label">Sex</label>
                    <select {...profileForm.register('sex')} className="input-field">
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Activity Level</label>
                    <select {...profileForm.register('activity_level')} className="input-field">
                      <option value="sedentary">Sedentary</option>
                      <option value="light">Light</option>
                      <option value="moderate">Moderate</option>
                      <option value="active">Active</option>
                      <option value="very_active">Very Active</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Goal</label>
                    <select {...profileForm.register('goal')} className="input-field">
                      <option value="lose_weight">Lose Weight</option>
                      <option value="maintain">Maintain</option>
                      <option value="gain_muscle">Gain Muscle</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Goal Pace</label>
                    <select {...profileForm.register('goal_pace')} className="input-field">
                      <option value="slow">Gentle (0.25 kg/week)</option>
                      <option value="moderate">Steady (0.5 kg/week)</option>
                      <option value="fast">Aggressive (1 kg/week)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label">Dietary Restrictions</label>
                  <input {...profileForm.register('dietary_restrictions')} className="input-field" placeholder="vegan, gluten-free, none..." />
                </div>
                <div>
                  <label className="label">Allergies</label>
                  <input {...profileForm.register('allergies')} className="input-field" placeholder="nuts, dairy..." />
                </div>

                <div className="flex items-center gap-3 p-4 bg-surface-2 rounded-xl">
                  <input {...profileForm.register('weekly_report_enabled')} type="checkbox" id="weekly" className="w-4 h-4 accent-primary" />
                  <label htmlFor="weekly" className="cursor-pointer">
                    <p className="text-text-primary text-sm font-medium">Weekly Email Reports</p>
                    <p className="text-text-muted text-xs">Receive a summary every Sunday</p>
                  </label>
                </div>

                <motion.button type="submit" disabled={updating} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} className="btn-primary w-full flex items-center justify-center gap-2">
                  {updating ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : <><Check size={15} /> Save Changes</>}
                </motion.button>
              </form>
            </GlassCard>
          </motion.div>
        )}

        {activeTab === 'password' && (
          <motion.div key="password" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <GlassCard className="p-6">
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="label">Current Password</label>
                  <input {...pwForm.register('current_password')} type="password" className="input-field" />
                </div>
                <div>
                  <label className="label">New Password</label>
                  <input {...pwForm.register('new_password')} type="password" className="input-field" />
                </div>
                <div>
                  <label className="label">Confirm New Password</label>
                  <input {...pwForm.register('confirm_password')} type="password" className="input-field" />
                </div>
                <motion.button type="submit" disabled={changingPw} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} className="btn-primary w-full flex items-center justify-center gap-2">
                  {changingPw ? <><Loader2 size={15} className="animate-spin" /> Updating...</> : 'Update Password'}
                </motion.button>
              </form>
            </GlassCard>
          </motion.div>
        )}

        {activeTab === 'targets' && (
          <motion.div key="targets" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
            <GlassCard className="p-6">
              <h3 className="font-semibold text-text-primary mb-1">Current Targets</h3>
              <p className="text-text-muted text-sm mb-4">These were calculated based on your stats and goal. Recalculate after updating your stats.</p>
              <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 mb-5">
                {[
                  { label: 'Daily Calories', value: user?.daily_calorie_target, suffix: ' kcal', color: 'text-secondary' },
                  { label: 'Protein', value: user?.daily_protein_target_g, suffix: 'g', color: 'text-primary' },
                  { label: 'Carbs', value: user?.daily_carb_target_g, suffix: 'g', color: 'text-secondary' },
                  { label: 'Fat', value: user?.daily_fat_target_g, suffix: 'g', color: 'text-amber' },
                ].map(({ label, value, suffix, color }) => (
                  <div key={label} className="bg-surface-2 rounded-xl p-4 text-center">
                    <p className={`font-heading font-bold text-2xl ${color}`}>{value ?? '—'}{suffix}</p>
                    <p className="text-text-muted text-xs mt-1">{label}</p>
                  </div>
                ))}
              </div>
              <motion.button
                onClick={handleRecalculate}
                disabled={recalculating}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {recalculating ? <><Loader2 size={15} className="animate-spin" /> Recalculating...</> : <><RefreshCw size={15} /> Recalculate with AI</>}
              </motion.button>
            </GlassCard>

            {/* Danger zone */}
            <GlassCard className="p-6 border border-accent/20">
              <h3 className="font-semibold text-accent mb-2 flex items-center gap-2">
                <Trash2 size={16} /> Danger Zone
              </h3>
              <p className="text-text-muted text-sm mb-4">This action is permanent and cannot be undone.</p>
              <button
                onClick={() => {
                  if (confirm('Are you sure? This will permanently delete your account and all data.')) {
                    deleteAccount()
                  }
                }}
                className="bg-accent/10 border border-accent/30 text-accent px-4 py-2 rounded-xl text-sm font-medium hover:bg-accent/20 transition-colors"
              >
                Delete My Account
              </button>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
