import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'
import type { User, RegisterResponse, TokenResponse } from '../types'

export function useMe() {
  return useQuery<User>({
    queryKey: ['me'],
    queryFn: () => api.get('/api/user/me').then((r) => r.data),
    enabled: !!localStorage.getItem('access_token'),
    retry: false,
  })
}

export function useLogin() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  return useMutation<TokenResponse, Error, { email: string; password: string }>({
    mutationFn: (body) => api.post('/api/auth/login', body).then((r) => r.data),
    onSuccess: (data) => {
      localStorage.setItem('access_token', data.access_token)
      localStorage.setItem('refresh_token', data.refresh_token)
      qc.invalidateQueries({ queryKey: ['me'] })
      navigate('/dashboard')
    },
  })
}

export function useRegister() {
  const navigate = useNavigate()
  return useMutation<RegisterResponse, Error, Record<string, unknown>>({
    mutationFn: (body) => api.post('/api/auth/register', body).then((r) => r.data),
    onSuccess: (data) => {
      localStorage.setItem('access_token', data.access_token)
      localStorage.setItem('refresh_token', data.refresh_token)
    },
  })
}

export function useLogout() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  return () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    qc.clear()
    navigate('/login')
  }
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: Partial<User>) => api.put('/api/user/me', body).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['me'] }),
  })
}

export function useRecalculateTargets() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => api.post('/api/user/recalculate-targets').then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['me'] }),
  })
}
