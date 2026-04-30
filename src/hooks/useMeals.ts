import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import api from '../lib/api'
import type { MealLog, MealAnalyseResult } from '../types'

export function useMeals(date?: Date) {
  const dateStr = date ? format(date, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd')
  const tzOffset = new Date().getTimezoneOffset()
  return useQuery<MealLog[]>({
    queryKey: ['meals', dateStr],
    queryFn: () => api.get('/api/meals', { params: { date: dateStr, tz_offset: tzOffset } }).then((r) => r.data),
  })
}

export function useAnalyseMeal() {
  return useMutation<MealAnalyseResult, Error, { description: string; meal_type: string }>({
    mutationFn: (body) => api.post('/api/meals/analyse', body).then((r) => r.data),
  })
}

export function useAnalyseMealImage() {
  return useMutation<MealAnalyseResult, Error, FormData>({
    mutationFn: (formData) =>
      api.post('/api/meals/image', formData).then((r) => r.data),
  })
}

export function useCreateMeal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: Partial<MealLog>) =>
      api.post('/api/meals', {
        ...body,
        local_date: format(new Date(), 'yyyy-MM-dd'),
        tz_offset: new Date().getTimezoneOffset(),
      }).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['meals'] })
      qc.invalidateQueries({ queryKey: ['daily-stats'] })
    },
  })
}

export function useUpdateMeal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: Partial<MealLog> & { id: number }) =>
      api.put(`/api/meals/${id}`, body).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['meals'] })
      qc.invalidateQueries({ queryKey: ['daily-stats'] })
    },
  })
}

export function useDeleteMeal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete(`/api/meals/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['meals'] })
      qc.invalidateQueries({ queryKey: ['daily-stats'] })
    },
  })
}
