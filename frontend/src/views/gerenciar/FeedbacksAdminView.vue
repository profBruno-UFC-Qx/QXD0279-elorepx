<script setup lang="ts">
import PageHeader from '@/components/ui/PageHeader.vue'
import Pagination from '@/components/ui/Pagination.vue'
import { api, querystring } from '@/services/http'
import type { Page, PageMeta } from '@/types'
import { onMounted, ref } from 'vue'

interface Feedback { id: number; mensagem: string; criado_em: string; autor: string }

const itens = ref<Feedback[]>([])
const meta = ref<PageMeta>({ page: 1, limit: 10, total: 0, totalPages: 1 })
const erro = ref<string | null>(null)

async function carregar(page = 1) {
  try {
    const res = await api.get<Page<Feedback>>(`/feedback${querystring({ page, limit: meta.value.limit })}`)
    itens.value = res.data
    meta.value = res.meta
  } catch (err) {
    erro.value = (err as Error).message
  }
}
onMounted(() => carregar(1))
</script>

<template>
  <section class="page-container mt-8 mb-12 flex flex-col gap-5">
    <PageHeader titulo="Feedbacks recebidos" subtitulo="Sugestões e problemas enviados pelos usuários." />
    <p v-if="erro" class="text-sm text-red-600">{{ erro }}</p>
    <p v-if="!erro && itens.length === 0" class="text-sm text-gray-500">Nenhum feedback ainda.</p>
    <ul class="flex flex-col gap-2">
      <li v-for="f in itens" :key="f.id" class="border rounded-xl bg-white p-4 font-inter text-sm">
        <p class="whitespace-pre-line">{{ f.mensagem }}</p>
        <p class="text-xs text-gray-500 mt-2">{{ f.autor }} · {{ new Date(f.criado_em).toLocaleString('pt-BR') }}</p>
      </li>
    </ul>
    <Pagination :meta="meta" @change="carregar" />
  </section>
</template>
