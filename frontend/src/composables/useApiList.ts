import { api } from '@/services/http'
import type { Page } from '@/types'
import { onMounted, ref, type Ref } from 'vue'

export function useApiList<T>(path: string) {
  const items = ref<T[]>([]) as Ref<T[]>
  const loading = ref(true)
  const error = ref<string | null>(null)

  onMounted(async () => {
    try {
      const res = await api.get<Page<T> | T[]>(path)
      items.value = Array.isArray(res) ? res : res.data
    } catch (err) {
      error.value = (err as Error).message
    } finally {
      loading.value = false
    }
  })

  return { items, loading, error }
}