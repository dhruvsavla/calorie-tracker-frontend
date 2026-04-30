import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import api from '../lib/api'
import type { DailyStats, AnalyticsSummary, AIAnalysis, WeightLog } from '../types'

export function useDailyStats(start: Date, end: Date) {
  return useQuery<DailyStats[]>({
    queryKey: ['daily-stats', format(start, 'yyyy-MM-dd'), format(end, 'yyyy-MM-dd')],
    queryFn: () =>
      api.get('/api/analytics/daily-stats', {
        params: { start: format(start, 'yyyy-MM-dd'), end: format(end, 'yyyy-MM-dd') },
      }).then((r) => r.data),
  })
}

export function useTodayStats() {
  const today = new Date()
  return useDailyStats(today, today)
}

export function useAnalyticsSummary(start: Date, end: Date) {
  return useQuery<AnalyticsSummary>({
    queryKey: ['analytics-summary', format(start, 'yyyy-MM-dd'), format(end, 'yyyy-MM-dd')],
    queryFn: () =>
      api.get('/api/analytics/summary', {
        params: { start: format(start, 'yyyy-MM-dd'), end: format(end, 'yyyy-MM-dd') },
      }).then((r) => r.data),
  })
}

export function useWeightLogs() {
  return useQuery<WeightLog[]>({
    queryKey: ['weight-logs'],
    queryFn: () => api.get('/api/weight').then((r) => r.data),
  })
}

export function useLogWater() {
  const qc = useQueryClient()
  const todayKey = format(new Date(), 'yyyy-MM-dd')

  return useMutation<{ water_intake_ml: number }, Error, number>({
    mutationFn: (amount_ml) => api.post('/api/analytics/water', { amount_ml }).then((r) => r.data),
    onMutate: (amount_ml) => {
      // Optimistically update the cached daily-stats so the UI reacts instantly
      qc.setQueryData<DailyStats[]>(['daily-stats', todayKey, todayKey], (old) => {
        if (!old || old.length === 0) {
          return [{ date: todayKey, water_intake_ml: amount_ml } as DailyStats]
        }
        const hasToday = old.some((s) => s.date === todayKey)
        if (!hasToday) {
          return [...old, { date: todayKey, water_intake_ml: amount_ml } as DailyStats]
        }
        return old.map((s) =>
          s.date === todayKey
            ? { ...s, water_intake_ml: (s.water_intake_ml ?? 0) + amount_ml }
            : s
        )
      })
    },
    onSuccess: (data) => {
      // Sync the confirmed server value
      qc.setQueryData<DailyStats[]>(['daily-stats', todayKey, todayKey], (old) => {
        if (!old) return old
        return old.map((s) =>
          s.date === todayKey
            ? { ...s, water_intake_ml: data.water_intake_ml }
            : s
        )
      })
    },
    onError: () => {
      // Roll back on failure
      qc.invalidateQueries({ queryKey: ['daily-stats', todayKey, todayKey] })
    },
  })
}

export function useAIAnalysis() {
  return useMutation<AIAnalysis, Error, { start_date: string; end_date: string }>({
    mutationFn: (body) => api.post('/api/analytics/ai-analysis', body).then((r) => r.data),
  })
}

export function useDailyTip() {
  return useQuery({
    queryKey: ['daily-tip'],
    queryFn: () => api.get('/api/insights/daily-tip').then((r) => r.data),
    staleTime: 1000 * 60 * 60 * 6,
  })
}
