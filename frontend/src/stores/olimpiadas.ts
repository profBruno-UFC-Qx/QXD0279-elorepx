import { api, querystring } from '@/services/http'
import type { Olimpiada, Page } from '@/types'
import { defineStore } from 'pinia'
import { ref } from 'vue'

export type OlimpiadaPayload = Omit<Olimpiada, 'id'>

export const useOlimpiadasStore = defineStore('olimpiadas', () => {
  const items = ref<Olimpiada[]>([])
  const loaded = ref(false)
  const loading = ref(false)

  /** Carrega todas (são poucas) e mantém em cache; use force para recarregar. */
  async function load(force = false) {
    if (loaded.value && !force) return
    loading.value = true
    try {
      const page = await api.get<Page<Olimpiada>>(`/olimpiadas${querystring({ limit: 100 })}`)
      items.value = page.data
      loaded.value = true
    } finally {
      loading.value = false
    }
  }

  async function create(payload: OlimpiadaPayload) {
    await api.post('/olimpiadas', payload)
    await load(true)
  }

  async function update(id: number, payload: OlimpiadaPayload) {
    await api.put(`/olimpiadas/${id}`, payload)
    await load(true)
  }

  async function remove(id: number) {
    await api.delete(`/olimpiadas/${id}`)
    await load(true)
  }

  return { items, loaded, loading, load, create, update, remove }
})
