import { api, querystring } from '@/services/http'
import type { AuthUser, Page, PageMeta, Role } from '@/types'
import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'

export const useUsuariosStore = defineStore('usuarios', () => {
  const items = ref<AuthUser[]>([])
  const meta = ref<PageMeta>({ page: 1, limit: 10, total: 0, totalPages: 1 })
  const loading = ref(false)
  const error = ref<string | null>(null)
  const filtros = reactive({ role: '' as Role | '', search: '' })

  async function load(page = meta.value.page) {
    loading.value = true
    error.value = null
    try {
      const res = await api.get<Page<AuthUser>>(`/usuarios${querystring({ ...filtros, page, limit: meta.value.limit })}`)
      items.value = res.data
      meta.value = res.meta
    } catch (err) {
      error.value = (err as Error).message
    } finally {
      loading.value = false
    }
  }

  async function alterarPapel(id: number, role: Role) {
    await api.patch(`/usuarios/${id}/role`, { role })
    await load()
  }

  async function remove(id: number) {
    await api.delete(`/usuarios/${id}`)
    const pagina = items.value.length === 1 && meta.value.page > 1 ? meta.value.page - 1 : meta.value.page
    await load(pagina)
  }

  return { items, meta, loading, error, filtros, load, alterarPapel, remove }
})
