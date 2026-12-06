import { api, querystring } from '@/services/http'
import type { NivelDificuldade, Page, PageMeta, QuestaoAdmin, QuestaoPayload } from '@/types'
import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'

export const useQuestoesStore = defineStore('questoes', () => {
  const items = ref<QuestaoAdmin[]>([])
  const meta = ref<PageMeta>({ page: 1, limit: 8, total: 0, totalPages: 1 })
  const loading = ref(false)
  const error = ref<string | null>(null)

  const filtros = reactive({
    olimpiada_id: '' as string | number,
    nivel: '' as NivelDificuldade | '',
    assunto: '',
    search: '',
    minhas: false,
  })

  async function load(page = meta.value.page) {
    loading.value = true
    error.value = null
    try {
      const res = await api.get<Page<QuestaoAdmin>>(`/questoes${querystring({ ...filtros, page, limit: meta.value.limit })}`)
      items.value = res.data
      meta.value = res.meta
    } catch (err) {
      error.value = (err as Error).message
    } finally {
      loading.value = false
    }
  }

  async function aplicarFiltros() {
    await load(1)
  }

  async function limparFiltros() {
    Object.assign(filtros, { olimpiada_id: '', nivel: '', assunto: '', search: '', minhas: false })
    await load(1)
  }

  async function save(payload: QuestaoPayload, id?: number) {
    if (id) await api.put(`/questoes/${id}`, payload)
    else await api.post('/questoes', payload)
    await load()
  }

  async function remove(id: number) {
    await api.delete(`/questoes/${id}`)
    const pagina = items.value.length === 1 && meta.value.page > 1 ? meta.value.page - 1 : meta.value.page
    await load(pagina)
  }

  return { items, meta, loading, error, filtros, load, aplicarFiltros, limparFiltros, save, remove }
})
