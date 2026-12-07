<script setup lang="ts">
import AppModal from '@/components/ui/AppModal.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import { mensagemDeErro } from '@/services/http'
import { useOlimpiadasStore, type OlimpiadaPayload } from '@/stores/olimpiadas'
import type { Olimpiada } from '@/types'
import { Pencil, Plus, Trash2 } from 'lucide-vue-next'
import { onMounted, reactive, ref } from 'vue'

const store = useOlimpiadasStore()
const modalAberto = ref(false)
const editandoId = ref<number | null>(null)
const salvando = ref(false)
const erro = ref<string | null>(null)

const vazio = (): OlimpiadaPayload => ({
  nome: '', descricao: '', detalhamento: '', site_oficial: '', rede_social: '',
  data_inscricao_inicio: null, data_inscricao_fim: null, data_prova: null,
})
const form = reactive<OlimpiadaPayload>(vazio())

onMounted(() => store.load(true))

function abrirNova() {
  editandoId.value = null
  Object.assign(form, vazio())
  erro.value = null
  modalAberto.value = true
}

function abrirEdicao(o: Olimpiada) {
  editandoId.value = o.id
  const { id: _id, ...resto } = o
  Object.assign(form, resto)
  erro.value = null
  modalAberto.value = true
}

function limpar(p: OlimpiadaPayload): OlimpiadaPayload {
  const t = (v: string | null) => (v && v.trim() ? v.trim() : null)
  return {
    nome: p.nome.trim(),
    descricao: t(p.descricao), detalhamento: t(p.detalhamento),
    site_oficial: t(p.site_oficial), rede_social: t(p.rede_social),
    data_inscricao_inicio: p.data_inscricao_inicio || null,
    data_inscricao_fim: p.data_inscricao_fim || null,
    data_prova: p.data_prova || null,
  }
}

async function salvar() {
  salvando.value = true
  erro.value = null
  try {
    if (editandoId.value) await store.update(editandoId.value, limpar(form))
    else await store.create(limpar(form))
    modalAberto.value = false
  } catch (err) {
    erro.value = mensagemDeErro(err)
  } finally {
    salvando.value = false
  }
}

async function excluir(o: Olimpiada) {
  if (!window.confirm(`Excluir a olimpíada ${o.nome}? As questões dela ficarão sem olimpíada.`)) return
  try {
    await store.remove(o.id)
  } catch (err) {
    erro.value = mensagemDeErro(err)
  }
}

const fmt = (d: string | null) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('pt-BR') : '—')
const campo = 'w-full py-2 px-2 border-2 rounded-xl border-[#595959] outline-none text-sm bg-white'
</script>

<template>
  <section class="page-container mt-8 mb-12 flex flex-col gap-5">
    <PageHeader titulo="Gerenciar olimpíadas" subtitulo="Cadastre e mantenha as olimpíadas exibidas na plataforma.">
      <button class="bg-elorepx-purple-700 text-white rounded-lg py-2 px-3 flex items-center gap-1 text-sm" @click="abrirNova"><Plus :size="16" /> Nova olimpíada</button>
    </PageHeader>

    <p v-if="erro && !modalAberto" class="text-sm text-red-600">{{ erro }}</p>

    <div class="overflow-x-auto border rounded-xl bg-white">
      <table class="w-full text-sm font-inter">
        <thead class="bg-gray-50 text-left text-xs uppercase text-gray-500">
          <tr><th class="p-3">Sigla</th><th class="p-3">Nome</th><th class="p-3">Inscrições</th><th class="p-3">Prova</th><th class="p-3 text-right">Ações</th></tr>
        </thead>
        <tbody>
          <tr v-if="store.loading"><td colspan="5" class="p-6 text-center text-gray-500">Carregando…</td></tr>
          <tr v-for="o in store.items" v-else :key="o.id" class="border-t">
            <td class="p-3 font-bold">{{ o.nome }}</td>
            <td class="p-3">{{ o.descricao }}</td>
            <td class="p-3">{{ fmt(o.data_inscricao_inicio) }} → {{ fmt(o.data_inscricao_fim) }}</td>
            <td class="p-3">{{ fmt(o.data_prova) }}</td>
            <td class="p-3"><div class="flex justify-end gap-1">
              <button class="p-1.5 rounded-lg border hover:bg-gray-100" aria-label="Editar" @click="abrirEdicao(o)"><Pencil :size="14" /></button>
              <button class="p-1.5 rounded-lg border border-red-300 text-red-700 hover:bg-red-50" aria-label="Excluir" @click="excluir(o)"><Trash2 :size="14" /></button>
            </div></td>
          </tr>
        </tbody>
      </table>
    </div>

    <AppModal v-if="modalAberto" :titulo="editandoId ? 'Editar olimpíada' : 'Nova olimpíada'" @close="modalAberto = false">
      <form class="flex flex-col gap-3 text-sm" @submit.prevent="salvar">
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label class="flex flex-col gap-1">Sigla / nome<input v-model="form.nome" :class="campo" required minlength="2" maxlength="120" /></label>
          <label class="flex flex-col gap-1">Descrição curta<input v-model="form.descricao" :class="campo" /></label>
        </div>
        <label class="flex flex-col gap-1">Detalhamento<textarea v-model="form.detalhamento" :class="campo" rows="3" /></label>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label class="flex flex-col gap-1">Site oficial<input v-model="form.site_oficial" :class="campo" placeholder="https://" /></label>
          <label class="flex flex-col gap-1">Rede social<input v-model="form.rede_social" :class="campo" placeholder="https://" /></label>
        </div>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label class="flex flex-col gap-1">Início das inscrições<input v-model="form.data_inscricao_inicio" type="date" :class="campo" /></label>
          <label class="flex flex-col gap-1">Fim das inscrições<input v-model="form.data_inscricao_fim" type="date" :class="campo" /></label>
          <label class="flex flex-col gap-1">Data da prova<input v-model="form.data_prova" type="date" :class="campo" /></label>
        </div>
        <p v-if="erro" class="text-red-600">{{ erro }}</p>
        <div class="flex justify-end gap-2">
          <button type="button" class="py-2 px-3 rounded-lg border" @click="modalAberto = false">Cancelar</button>
          <button type="submit" class="bg-elorepx-purple-700 text-white rounded-lg py-2 px-4 disabled:opacity-50" :disabled="salvando">{{ salvando ? 'Salvando…' : 'Salvar' }}</button>
        </div>
      </form>
    </AppModal>
  </section>
</template>
