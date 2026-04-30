import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import api from '../lib/api'
import type { WorkoutLog, WorkoutAnalyseResult } from '../types'

export function useWorkouts(date?: Date) {
  const dateStr = date ? format(date, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd')
  const tzOffset = new Date().getTimezoneOffset()
  return useQuery<WorkoutLog[]>({
    queryKey: ['workouts', dateStr],
    queryFn: () => api.get('/api/workouts', { params: { date: dateStr, tz_offset: tzOffset } }).then((r) => r.data),
  })
}

export function useAnalyseWorkout() {
  return useMutation<WorkoutAnalyseResult, Error, { workout_type: string; description: string; duration_minutes: number; intensity: string }>({
    mutationFn: (body) => api.post('/api/workouts/analyse', body).then((r) => r.data),
  })
}

export function useCreateWorkout() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: Partial<WorkoutLog>) =>
      api.post('/api/workouts', {
        ...body,
        local_date: format(new Date(), 'yyyy-MM-dd'),
        tz_offset: new Date().getTimezoneOffset(),
      }).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workouts'] })
      qc.invalidateQueries({ queryKey: ['daily-stats'] })
    },
  })
}

export function useDeleteWorkout() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete(`/api/workouts/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workouts'] })
      qc.invalidateQueries({ queryKey: ['daily-stats'] })
    },
  })
}
