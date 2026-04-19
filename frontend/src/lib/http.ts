import axios, { type AxiosError } from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000'

export const http = axios.create({
  baseURL,
  timeout: 20_000,
  headers: { 'Content-Type': 'application/json' },
})

http.interceptors.request.use((config) => {
  try {
    const t = localStorage.getItem('vt-token')
    if (t) {
      config.headers.Authorization = `Bearer ${t}`
    }
  } catch {
    /* ignore */
  }
  return config
})

export function getApiErrorMessage(err: unknown): string {
  const ax = err as AxiosError<{ error?: string }>
  if (ax.response?.data && typeof ax.response.data === 'object' && 'error' in ax.response.data) {
    const e = ax.response.data.error
    if (typeof e === 'string') return e
  }
  if (ax.message) return ax.message
  return '请求失败'
}
