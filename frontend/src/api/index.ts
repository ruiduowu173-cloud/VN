import { http } from '@/lib/http'

/* ── Phrases ─────────────────────────────────────────────── */
export interface Phrase {
  id: string
  category: string
  vi: string
  zh: string
  pinyin?: string | null
  isFavorite: boolean
  createdAt: string
}

export async function fetchCategories(): Promise<string[]> {
  const { data } = await http.get<{ categories: string[] }>('/api/phrases/categories')
  return data.categories
}

export async function fetchPhrases(params?: { category?: string; q?: string; favorites?: boolean }): Promise<Phrase[]> {
  const { data } = await http.get<{ phrases: Phrase[] }>('/api/phrases', { params })
  return data.phrases
}

export async function toggleFavorite(id: string): Promise<Phrase> {
  const { data } = await http.patch<{ phrase: Phrase }>(`/api/phrases/${id}/favorite`)
  return data.phrase
}

/* ── FX ──────────────────────────────────────────────────── */
export interface FxSnapshot {
  id: string
  fromCode: string
  toCode: string
  rate: string
  source?: string | null
  createdAt: string
}

export async function fetchFxLatest(from = 'CNY', to = 'VND'): Promise<FxSnapshot> {
  const { data } = await http.get<{ snapshot: FxSnapshot }>('/api/fx/latest', {
    params: { from, to },
  })
  return data.snapshot
}

export async function createFxSnapshot(payload: { fromCode: string; toCode: string; rate: number; source?: string }): Promise<FxSnapshot> {
  const { data } = await http.post<{ snapshot: FxSnapshot }>('/api/fx', payload)
  return data.snapshot
}

/* ── Expenses ────────────────────────────────────────────── */
export interface Expense {
  id: string
  amountVnd: string
  category?: string | null
  note?: string | null
  spentAt: string
  createdAt: string
}

export async function fetchExpenses(params?: { from?: string; to?: string }): Promise<{ expenses: Expense[]; total: number }> {
  const { data } = await http.get<{ expenses: Expense[]; total: number }>('/api/expenses', { params })
  return data
}

export async function createExpense(payload: {
  amountVnd: number
  category?: string
  note?: string
  spentAt?: string
}): Promise<Expense> {
  const { data } = await http.post<{ expense: Expense }>('/api/expenses', payload)
  return data.expense
}

export async function deleteExpense(id: string): Promise<void> {
  await http.delete(`/api/expenses/${id}`)
}

/* ── Trips ───────────────────────────────────────────────── */
export interface Place {
  id: string
  name: string
  address?: string | null
  mapUrl?: string | null
  tags?: string[] | null
  sortOrder: number
}

export interface TripDay {
  id: string
  dayIndex: number
  date: string
  places: Place[]
}

export interface Trip {
  id: string
  title: string
  startDate?: string | null
  endDate?: string | null
  _count?: { days: number }
  days?: TripDay[]
}

export async function fetchTrips(): Promise<Trip[]> {
  const { data } = await http.get<{ trips: Trip[] }>('/api/trips')
  return data.trips
}

export async function fetchTrip(id: string): Promise<Trip> {
  const { data } = await http.get<{ trip: Trip }>(`/api/trips/${id}`)
  return data.trip
}

/* ── Checklist ───────────────────────────────────────────── */
export interface ChecklistItem {
  id: string
  title: string
  done: boolean
  sortOrder: number
}

export interface ChecklistTemplate {
  id: string
  name: string
  items: ChecklistItem[]
}

export async function fetchChecklists(): Promise<ChecklistTemplate[]> {
  const { data } = await http.get<{ templates: ChecklistTemplate[] }>('/api/checklist')
  return data.templates
}

export async function toggleChecklistItem(id: string): Promise<ChecklistItem> {
  const { data } = await http.patch<{ item: ChecklistItem }>(`/api/checklist/items/${id}`)
  return data.item
}
