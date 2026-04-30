import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { subDays, format, startOfMonth } from 'date-fns'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, PieChart, Pie, Cell, Legend,
} from 'recharts'
import { Sparkles, Loader2, TrendingUp } from 'lucide-react'
import { useDailyStats, useAnalyticsSummary, useAIAnalysis, useWeightLogs } from '../hooks/useAnalytics'
import { useMe } from '../hooks/useAuth'
import { GlassCard } from '../components/ui/GlassCard'
import { AnimatedNumber } from '../components/ui/AnimatedNumber'
import { SkeletonCard } from '../components/ui/SkeletonCard'
import toast from 'react-hot-toast'

const RANGES = [
  { label: 'Today', days: 0 },
  { label: '7 Days', days: 7 },
  { label: '30 Days', days: 30 },
  { label: 'Month', days: -1 },
]

const CHART_COLORS = { primary: '#6c63ff', secondary: '#00d4aa', accent: '#ff6b6b', amber: '#f59e0b' }

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card p-3 text-xs">
      <p className="text-text-muted mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color }}>{p.name}: {Math.round(p.value)}</p>
      ))}
    </div>
  )
}

const EmptyChart = () => (
  <div className="h-full flex flex-col items-center justify-center text-center py-8">
    <div className="text-5xl mb-3">📊</div>
    <p className="text-text-muted text-sm">Not enough data yet</p>
    <p className="text-text-muted text-xs mt-1">Log meals for a few days to see charts</p>
  </div>
)

export function Analysis() {
  const [rangeIdx, setRangeIdx] = useState(1)
  const [aiResult, setAiResult] = useState<any>(null)
  const [typewriterText, setTypewriterText] = useState('')
  const [typewriterDone, setTypewriterDone] = useState(false)

  const { data: user } = useMe()
  const { mutate: getAnalysis, isPending: analysing } = useAIAnalysis()

  const now = new Date()
  const range = RANGES[rangeIdx]
  const start = range.days === -1 ? startOfMonth(now) : range.days === 0 ? now : subDays(now, range.days)
  const end = now

  const { data: stats = [], isLoading } = useDailyStats(start, end)
  const { data: summary } = useAnalyticsSummary(start, end)
  const { data: weightLogs = [] } = useWeightLogs()

  const chartData = stats.map((s) => ({
    date: format(new Date(s.date), 'MMM d'),
    consumed: Math.round(s.total_calories_consumed),
    burned: Math.round(s.total_calories_burned_exercise),
    net: Math.round(s.net_calories),
    protein: Math.round(s.total_protein_g),
    carbs: Math.round(s.total_carbs_g),
    fat: Math.round(s.total_fat_g),
    goal_met: s.goal_met ? 1 : 0,
  }))

  const weightData = weightLogs.map((w) => ({
    date: format(new Date(w.logged_at), 'MMM d'),
    weight: w.weight_kg,
  }))

  const mealDistribution = stats.reduce<Record<string, number>>((acc, s) => {
    acc['On Goal'] = (acc['On Goal'] || 0) + (s.goal_met ? 1 : 0)
    acc['Over Target'] = (acc['Over Target'] || 0) + (!s.goal_met ? 1 : 0)
    return acc
  }, {})
  const pieData = Object.entries(mealDistribution).map(([name, value]) => ({ name, value }))
  const PIE_COLORS = [CHART_COLORS.secondary, CHART_COLORS.accent]

  const handleAIAnalysis = () => {
    getAnalysis(
      { start_date: format(subDays(now, 30), 'yyyy-MM-dd'), end_date: format(now, 'yyyy-MM-dd') },
      {
        onSuccess: (data) => {
          setAiResult(data)
          // Typewriter effect
          const text = data.what_is_working + ' ' + data.what_needs_improvement
          setTypewriterText('')
          setTypewriterDone(false)
          let i = 0
          const interval = setInterval(() => {
            if (i < text.length) {
              setTypewriterText(text.slice(0, ++i))
            } else {
              clearInterval(interval)
              setTypewriterDone(true)
            }
          }, 18)
        },
        onError: () => toast.error('AI analysis failed'),
      }
    )
  }

  const calTarget = user?.daily_calorie_target ?? 2000

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="page-header">Analysis</h1>
          <p className="text-text-muted mt-1">Trends, patterns, and insights</p>
        </div>
        <div className="flex flex-wrap gap-1 p-1 glass rounded-xl">
          {RANGES.map((r, i) => (
            <button
              key={r.label}
              onClick={() => setRangeIdx(i)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${rangeIdx === i ? 'bg-gradient-primary text-white' : 'text-text-muted hover:text-text-primary'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary stats */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Avg Daily Calories', value: summary?.avg_daily_calories ?? 0, suffix: ' kcal', color: 'text-secondary' },
            { label: 'Days on Goal', value: summary?.days_on_goal_pct ?? 0, suffix: '%', color: 'text-primary' },
            { label: 'Total Workouts', value: summary?.total_workouts ?? 0, suffix: '', color: 'text-amber' },
            { label: 'Current Streak', value: summary?.current_streak ?? 0, suffix: ' days', color: 'text-accent' },
          ].map(({ label, value, suffix, color }) => (
            <GlassCard key={label} className="p-5 stat-card">
              <p className="text-text-muted text-xs mb-2">{label}</p>
              <AnimatedNumber value={value} suffix={suffix} decimals={suffix === '%' ? 1 : 0} className={`font-heading font-bold text-2xl ${color}`} />
            </GlassCard>
          ))}
        </div>
      )}

      {/* Calorie trend */}
      <GlassCard className="p-5">
        <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
          <TrendingUp size={16} className="text-primary" /> Calorie Trend
        </h3>
        <div className="h-48">
          {chartData.length === 0 ? <EmptyChart /> : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fill: '#888899', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#888899', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={calTarget} stroke={CHART_COLORS.amber} strokeDasharray="4 4" label={{ value: 'Target', fill: CHART_COLORS.amber, fontSize: 10 }} />
                <Line type="monotone" dataKey="consumed" stroke={CHART_COLORS.primary} strokeWidth={2} dot={false} name="Consumed" />
                <Line type="monotone" dataKey="burned" stroke={CHART_COLORS.secondary} strokeWidth={2} dot={false} name="Burned" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Macros chart */}
        <GlassCard className="p-5">
          <h3 className="font-semibold text-text-primary mb-4">Macro Breakdown</h3>
          <div className="h-48">
            {chartData.length === 0 ? <EmptyChart /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barSize={8}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: '#888899', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#888899', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="protein" stackId="macros" fill={CHART_COLORS.primary} name="Protein" radius={[0, 0, 4, 4]} />
                  <Bar dataKey="carbs" stackId="macros" fill={CHART_COLORS.secondary} name="Carbs" />
                  <Bar dataKey="fat" stackId="macros" fill={CHART_COLORS.amber} name="Fat" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>

        {/* Goal achievement pie */}
        <GlassCard className="p-5">
          <h3 className="font-semibold text-text-primary mb-4">Goal Achievement</h3>
          <div className="h-48">
            {stats.length === 0 ? <EmptyChart /> : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={4} dataKey="value">
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', color: '#888899' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Weight chart */}
      {weightData.length > 0 && (
        <GlassCard className="p-5">
          <h3 className="font-semibold text-text-primary mb-4">Weight Progress</h3>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fill: '#888899', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={['auto', 'auto']} tick={{ fill: '#888899', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                {user?.target_weight_kg && (
                  <ReferenceLine y={user.target_weight_kg} stroke={CHART_COLORS.secondary} strokeDasharray="4 4" label={{ value: 'Goal', fill: CHART_COLORS.secondary, fontSize: 10 }} />
                )}
                <Line type="monotone" dataKey="weight" stroke={CHART_COLORS.amber} strokeWidth={2} dot={{ fill: CHART_COLORS.amber, r: 3 }} name="Weight (kg)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      )}

      {/* AI Analysis section */}
      <GlassCard className="p-6 border border-primary/20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-primary" />
            <h3 className="font-semibold text-text-primary">AI Deep Analysis</h3>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAIAnalysis}
            disabled={analysing}
            className="btn-primary flex items-center gap-2 text-sm py-2"
          >
            {analysing ? <><Loader2 size={14} className="animate-spin" /> Analysing 30 days...</> : '✨ Generate Analysis'}
          </motion.button>
        </div>

        <AnimatePresence>
          {aiResult && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="bg-surface-2 rounded-xl p-4">
                <p className="text-text-primary text-sm leading-relaxed">
                  {typewriterDone ? aiResult.what_is_working + ' ' + aiResult.what_needs_improvement : typewriterText}
                  {!typewriterDone && <span className="animate-pulse">|</span>}
                </p>
              </div>

              {typewriterDone && (
                <>
                  <div>
                    <h4 className="text-sm font-medium text-secondary mb-2">5 Actionable Recommendations</h4>
                    <ul className="space-y-2">
                      {aiResult.recommendations?.map((rec: string, i: number) => (
                        <motion.li
                          key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="flex items-start gap-2 text-sm text-text-primary"
                        >
                          <span className="text-primary font-bold">{i + 1}.</span> {rec}
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex items-center justify-between bg-surface-2 rounded-xl p-4">
                    <div>
                      <p className="text-text-muted text-xs mb-1">Projected Timeline</p>
                      <p className="text-text-primary text-sm">{aiResult.projected_timeline}</p>
                    </div>
                    <div className="text-center">
                      <p className="font-heading font-bold text-3xl text-primary">{aiResult.overall_score}</p>
                      <p className="text-text-muted text-xs">/10 score</p>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {!aiResult && !analysing && (
          <p className="text-text-muted text-sm text-center py-4">
            Click the button above to get a comprehensive 30-day AI analysis with personalised recommendations.
          </p>
        )}
      </GlassCard>
    </div>
  )
}
