<script setup lang="ts">
import PageHeader from '@/components/ui/PageHeader.vue'
import Pagination from '@/components/ui/Pagination.vue'
import { api, querystring } from '@/services/http'
import type { Page, PageMeta } from '@/types'
import { onMounted, ref } from 'vue'

interface Resumo {
  total_alunos: number
  total_respostas: number
  taxa_acerto_geral: number
  por_assunto: { assunto: string; total: number; acertos: number; taxa_acerto: number }[]
}
interface AlunoDesempenho {
  id: number
  nickname: string
  xp: number
  nivel_narrativo: string
  sequencia_dias: number
  total_respostas: number
  acertos: number
  taxa_acerto: number
}

const resumo = ref<Resumo | null>(null)
const alunos = ref<AlunoDesempenho[]>([])
const meta = ref<PageMeta>({ page: 1, limit: 10, total: 0, totalPages: 1 })
const search = ref('')
const loading = ref(true)
const erro = ref<string | null>(null)

async function carregarAlunos(page = 1) {
  const res = await api.get<Page<AlunoDesempenho>>(`/desempenho/alunos${querystring({ page, limit: meta.value.limit, search: search.value })}`)
  alunos.value = res.data
  meta.value = res.meta
}

onMounted(async () => {
  try {
    const [r] = await Promise.all([api.get<Resumo>('/desempenho/resumo'), carregarAlunos(1)])
    resumo.value = r
  } catch (err) {
    erro.value = (err as Error).message
  } finally {
    loading.value = false
  }
})

const campo = 'py-2 px-2 border-2 rounded-xl border-[#595959] outline-none text-sm bg-white'
</script>

<template>
  <section class="page-container mt-8 mb-12 flex flex-col gap-6">
    <PageHeader titulo="Desempenho da turma" subtitulo="Acompanhe onde os alunos mais acertam e erram para orientar a preparação." />

    <p v-if="erro" class="text-sm text-red-600">{{ erro }}</p>
    <p v-if="loading" class="text-sm text-gray-500">Carregando…</p>

    <template v-if="resumo">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div class="border rounded-xl bg-white p-4"><p class="text-xs text-gray-500 uppercase">Alunos</p><p class="font-display text-3xl text-elorepx-purple-600">{{ resumo.total_alunos }}</p></div>
        <div class="border rounded-xl bg-white p-4"><p class="text-xs text-gray-500 uppercase">Questões respondidas</p><p class="font-display text-3xl text-elorepx-purple-600">{{ resumo.total_respostas }}</p></div>
        <div class="border rounded-xl bg-white p-4"><p class="text-xs text-gray-500 uppercase">Taxa de acerto geral</p><p class="font-display text-3xl text-elorepx-purple-600">{{ resumo.taxa_acerto_geral }}%</p></div>
      </div>

      <div class="border rounded-xl bg-white p-4 flex flex-col gap-3">
        <h2 class="font-display text-lg text-elorepx-purple-600">Acerto por assunto</h2>
        <p v-if="resumo.por_assunto.length === 0" class="text-sm text-gray-500">Ainda não há respostas registradas.</p>
        <div v-for="a in resumo.por_assunto" :key="a.assunto" class="flex flex-col gap-1 text-sm font-inter">
          <div class="flex justify-between"><span>{{ a.assunto }}</span><span class="text-gray-500">{{ a.acertos }}/{{ a.total }} ({{ a.taxa_acerto }}%)</span></div>
          <div class="bg-[#D4D3D3] rounded-full h-2 overflow-hidden" role="progressbar" :aria-valuenow="a.taxa_acerto" aria-valuemin="0" aria-valuemax="100">
            <div class="bg-elorepx-purple-600 h-full" :style="{ width: a.taxa_acerto + '%' }" />
          </div>
        </div>
      </div>
    </template>

    <div class="flex flex-col gap-3">
      <h2 class="font-display text-lg text-elorepx-purple-600">Alunos</h2>
      <form class="flex gap-2 font-inter text-sm" @submit.prevent="carregarAlunos(1)">
        <input v-model="search" :class="campo" placeholder="Buscar por apelido" />
        <button class="bg-elorepx-purple-700 text-white rounded-lg py-2 px-3" type="submit">Buscar</button>
      </form>
      <div class="overflow-x-auto border rounded-xl bg-white">
        <table class="w-full text-sm font-inter">
          <thead class="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr><th class="p-3">Aluno</th><th class="p-3">Nível</th><th class="p-3">XP</th><th class="p-3">Sequência</th><th class="p-3">Respostas</th><th class="p-3">Acerto</th></tr>
          </thead>
          <tbody>
            <tr v-if="alunos.length === 0"><td colspan="6" class="p-6 text-center text-gray-500">Nenhum aluno encontrado.</td></tr>
            <tr v-for="a in alunos" :key="a.id" class="border-t">
              <td class="p-3 font-bold">{{ a.nickname }}</td><td class="p-3">{{ a.nivel_narrativo }}</td><td class="p-3">{{ a.xp }}</td>
              <td class="p-3">{{ a.sequencia_dias }} dia(s)</td><td class="p-3">{{ a.acertos }}/{{ a.total_respostas }}</td><td class="p-3">{{ a.taxa_acerto }}%</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pagination :meta="meta" @change="carregarAlunos" />
    </div>
  </section>
</template>
