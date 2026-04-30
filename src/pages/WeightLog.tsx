import { useState } from 'react'
import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { Scale, TrendingDown, TrendingUp, Minus, Trash2, Loader2 } from 'lucide-react'
import { useWeightLogs } from '../hooks/useAnalytics'
import { useMe } from '../hooks/useAuth'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../lib/api'
import { GlassCard } from '../components/ui/GlassCard'
import { AnimatedNumber } from '../components/ui/AnimatedNumber'
import toast from 'react-hot-toast'

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card p-3 text-xs">
      <p className="text-text-muted">{label}</p>
      <p className="text-amber font-medium">{payload[0].value} kg</p>
    </div>
  )
}

export function WeightLog() {
  const [weight, setWeight] = useState('')
  const [notes, setNotes] = useState('')
  const { data: user } = useMe()
  const { data: logs = [], isLoading } = useWeightLogs()
  const qc = useQueryClient()

  const { mutate: logWeight, isPending } = useMutation({
    mutationFn: (body: { weight_kg: number; notes?: string }) =>
      api.post('/api/weight', body).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['weight-logs'] })
      qc.invalidateQueries({ queryKey: ['me'] })
      setWeight('')
      setNotes('')
      toast.success('Weight logged!')
    },
  })

  const { mutate: deleteLog } = useMutation({
    mutationFn: (id: number) => api.delete(`/api/weight/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['weight-logs'] })
      toast.success('Entry removed')
    },
  })

  const chartData = logs.map((l) => ({
    date: format(new Date(l.logged_at), 'MMM d'),
    weight: l.weight_kg,
  }))

  const current = logs.at(-1)?.weight_kg ?? user?.weight_kg ?? 0
  const start = logs.at(0)?.weight_kg ?? user?.weight_kg ?? 0
  const change = current - start
  const target = user?.target_weight_kg

  const TrendIcon = change < -0.1 ? TrendingDown : change > 0.1 ? TrendingUp : Minus
  const trendColor = change < -0.1 ? 'text-secondary' : change > 0.1 ? 'text-accent' : 'text-amber'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const w = parseFloat(weight)
    if (!w || isNaN(w) || w < 20 || w > 500) return toast.error('Enter a valid weight (20–500 kg)')
    logWeight({ weight_kg: w, notes: notes || undefined })
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="page-header">Weight Log</h1>
        <p className="text-text-muted mt-1">Track your weight progress over time</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <GlassCard className="p-5 text-center">
          <p className="text-text-muted text-xs mb-2">Current</p>
          <AnimatedNumber value={current} decimals={1} suffix=" kg" className="font-heading font-bold text-2xl text-text-primary" />
        </GlassCard>
        <GlassCard className="p-5 text-center">
          <p className="text-text-muted text-xs mb-2">Change</p>
          <div className={`flex items-center justify-center gap-1.5 font-heading font-bold text-2xl ${trendColor}`}>
            <TrendIcon size={20} />
            <AnimatedNumber value={Math.abs(change)} decimals={1} suffix=" kg" />
          </div>
        </GlassCard>
        <GlassCard className="p-5 text-center">
          <p className="text-text-muted text-xs mb-2">Goal</p>
          <AnimatedNumber value={target ?? 0} decimals={1} suffix=" kg" className="font-heading font-bold text-2xl text-primary" />
          {target && current > 0 && (
            <p className="text-text-muted text-xs mt-1">{Math.abs(current - target).toFixed(1)} kg to go</p>
          )}
        </GlassCard>
      </div>

      {/* Log form */}
      <GlassCard className="p-5">
        <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Scale size={16} className="text-amber" /> Log Today's Weight
        </h3>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <input
              type="number"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="e.g. 74.5"
              className="input-field"
            />
          </div>
          <div className="flex-1">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes (optional)"
              className="input-field"
            />
          </div>
          <motion.button
            type="submit"
            disabled={isPending}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="btn-primary px-6 flex items-center justify-center gap-2 whitespace-nowrap"
          >
            {isPending ? <Loader2 size={15} className="animate-spin" /> : '+ Log'}
          </motion.button>
        </form>
      </GlassCard>

      {/* Chart */}
      {chartData.length > 1 && (
        <GlassCard className="p-5">
          <h3 className="font-semibold text-text-primary mb-4">Weight Over Time</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fill: '#888899', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={['auto', 'auto']} tick={{ fill: '#888899', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                {target && (
                  <ReferenceLine y={target} stroke="#00d4aa" strokeDasharray="4 4"
                    label={{ value: 'Goal', fill: '#00d4aa', fontSize: 10 }} />
                )}
                <Line type="monotone" dataKey="weight" stroke="#f59e0b" strokeWidth={2}
                  dot={{ fill: '#f59e0b', r: 4 }} activeDot={{ r: 6 }} name="Weight" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      )}

      {/* History */}
      <GlassCard className="p-5">
        <h3 className="font-semibold text-text-primary mb-4">History</h3>
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-12 bg-surface-2 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <p className="text-text-muted text-sm text-center py-6">No entries yet — log your first weight above</p>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto no-scrollbar">
            {[...logs].reverse().map((log) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-between bg-surface-2 rounded-xl px-4 py-3 group"
              >
                <div>
                  <p className="font-medium text-text-primary">{log.weight_kg} kg</p>
                  <p className="text-text-muted text-xs">{format(new Date(log.logged_at), 'MMM d, yyyy')}</p>
                </div>
                {log.notes && <p className="text-text-muted text-xs flex-1 mx-4 truncate">{log.notes}</p>}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => deleteLog(log.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-accent/10 text-text-muted hover:text-accent"
                >
                  <Trash2 size={14} />
                </motion.button>
              </motion.div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  )
}
