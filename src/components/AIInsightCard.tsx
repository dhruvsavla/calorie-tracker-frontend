import { motion } from 'framer-motion'
import { Sparkles, RefreshCw } from 'lucide-react'
import { useDailyTip } from '../hooks/useAnalytics'

export function AIInsightCard() {
  const { data, isLoading, refetch, isFetching } = useDailyTip()

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-5 border border-primary/20 relative overflow-hidden"
    >
      {/* Gradient accent */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-primary" />

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 rounded-lg bg-primary/10">
            <Sparkles size={16} className="text-primary" />
          </div>
          <span className="text-sm font-semibold text-primary">AI Daily Tip</span>
        </div>
        <motion.button
          whileHover={{ rotate: 180 }}
          transition={{ duration: 0.3 }}
          onClick={() => refetch()}
          disabled={isFetching}
          className="p-1 rounded text-text-muted hover:text-text-primary disabled:opacity-50"
        >
          <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
        </motion.button>
      </div>

      {isLoading || isFetching ? (
        <div className="space-y-2">
          <div className="h-3 bg-surface-2 rounded animate-pulse w-full" />
          <div className="h-3 bg-surface-2 rounded animate-pulse w-4/5" />
        </div>
      ) : (
        <p className="text-text-primary text-sm leading-relaxed">
          {data?.content || 'Log your meals today to get a personalized tip!'}
        </p>
      )}
    </motion.div>
  )
}
