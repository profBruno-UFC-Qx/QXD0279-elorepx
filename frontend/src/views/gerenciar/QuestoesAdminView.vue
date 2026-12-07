<script setup lang="ts">
import AppModal from '@/components/ui/AppModal.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import Pagination from '@/components/ui/Pagination.vue'
import { mensagemDeErro } from '@/services/http'
import { useAuthStore } from '@/stores/auth'
import { useOlimpiadasStore } from '@/stores/olimpiadas'
import { useQuestoesStore } from '@/stores/questoes'
import { ROTULO_NIVEL, type Alternativa, type NivelDificuldade, type QuestaoAdmin } from '@/types'
import { Pencil, Plus, Trash2 } from 'lucide-vue-next'
import { computed, onMounted, reactive, ref } from 'vue'

const auth = useAuthStore()
const store = useQuestoesStore()
const olimpiadas = useOlimpiadasStore()

const LETRAS = ['a', 'b', 'c', 'd', 'e']

interface Formulario {
  id: number | null
  olimpiada_id: number | ''
  assunto: string
  nivel_dificuldade: NivelDificuldade
  enunciado: string
  textos: string[]
  correta: string
}

const modalAberto = ref(false)
const salvando = ref(false)
const erroForm = ref<string | null>(null)
const erroLista = ref<string | null>(null)
const form = reactive<Formulario>(novoFormulario())

function novoFormulario(): Formulario {
  return { id: null, olimpiada_id: '', assunto: '', nivel_dificuldade: 'facil', enunciado: '', textos: ['', '', '', ''], correta: 'a' }
}

onMounted(() => {
  olimpiadas.load()
  store.load(1)
})

function podeEditar(q: QuestaoAdmin) {
  return auth.isAdmin || q.autor?.id === auth.user?.id
}

function abrirNova() {
  Object.assign(form, novoFormulario())
  erroForm.value = null
  modalAberto.value = true
}

function abrirEdicao(q: QuestaoAdmin) {
  const textos = LETRAS.map((l) => q.alternativas.find((a) => a.id === l)?.texto ?? '')
  Object.assign(form, {
    id: q.id,
    olimpiada_id: q.olimpiada_id ?? '',
    assunto: q.assunto,
    nivel_dificuldade: q.nivel_dificuldade,
    enunciado: q.enunciado,
    textos,
    correta: q.resposta_correta,
  })
  erroForm.value = null
  modalAberto.value = true
}

const alternativasPreenchidas = computed<Alternativa[]>(() =>
  form.textos.map((texto, i) => ({ id: LETRAS[i], texto: texto.trim() })).filter((a) => a.texto.length > 0),
)

async function salvar() {
  erroForm.value = null
  if (form.olimpiada_id === '') return (erroForm.value = 'Escolha a olimpíada.')
  if (alternativasPreenchidas.value.length < 2) return (erroForm.value = 'Preencha pelo menos 2 alternativas.')
  if (!alternativasPreenchidas.value.some((a) => a.id === form.correta)) {
    return (erroForm.value = 'A alternativa marcada como correta está vazia.')
  }

  salvando.value = true
  try {
    await store.save(
      {
        olimpiada_id: Number(form.olimpiada_id),
        assunto: form.assunto,
        nivel_dificuldade: form.nivel_dificuldade,
        enunciado: form.enunciado,
        alternativas: alternativasPreenchidas.value,
        resposta_correta: form.correta,
      },
      form.id ?? undefined,
    )
    modalAberto.value = false
  } catch (err) {
    erroForm.value = mensagemDeErro(err)
  } finally {
    salvando.value = false
  }
}

async function excluir(q: QuestaoAdmin) {
  if (!window.confirm('Excluir esta questão? As tentativas dos alunos nela também serão removidas.')) return
  erroLista.value = null
  try {
    await store.remove(q.id)
  } catch (err) {
    erroLista.value = mensagemDeErro(err)
  }
}

const campo = 'w-full py-2 px-2 border-2 rounded-xl border-[#595959] outline-none text-sm bg-white'
</script>

<template>
  <section class="page-container mt-8 mb-12 flex flex-col gap-5">
    <PageHeader titulo="Gerenciar questões" :subtitulo="auth.isAdmin ? 'Você pode editar todas as questões.' : 'Você pode editar apenas as questões que criou.'">
      <button class="bg-elorepx-purple-700 text-white rounded-lg py-2 px-3 flex items-center gap-1 text-sm" @click="abrirNova">
        <Plus :size="16" /> Nova questão
      </button>
    </PageHeader>

    <!-- filtros -->
    <form class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5 items-end font-inter text-sm" @submit.prevent="store.aplicarFiltros()">
      <label class="flex flex-col gap-1">Olimpíada
        <select v-model="store.filtros.olimpiada_id" :class="campo">
          <option value="">Todas</option>
          <option v-for="o in olimpiadas.items" :key="o.id" :value="o.id">{{ o.nome }}</option>
        </select>
      </label>
      <label class="flex flex-col gap-1">Nível
        <select v-model="store.filtros.nivel" :class="campo">
          <option value="">Todos</option>
          <option v-for="(rotulo, valor) in ROTULO_NIVEL" :key="valor" :value="valor">{{ rotulo }}</option>
        </select>
      </label>
      <label class="flex flex-col gap-1">Assunto
        <input v-model="store.filtros.assunto" :class="campo" placeholder="Ex.: Astronomia" />
      </label>
      <label class="flex flex-col gap-1">Buscar no enunciado
        <input v-model="store.filtros.search" :class="campo" placeholder="palavra-chave" />
      </label>
      <div class="flex items-center gap-3">
        <label class="flex items-center gap-1 text-xs"><input v-model="store.filtros.minhas" type="checkbox" /> Só minhas</label>
        <button class="bg-elorepx-purple-700 text-white rounded-lg py-2 px-3 text-sm" type="submit">Filtrar</button>
        <button class="text-xs underline text-gray-600" type="button" @click="store.limparFiltros()">Limpar</button>
      </div>
    </form>

    <p v-if="store.error || erroLista" class="text-sm text-red-600">{{ store.error ?? erroLista }}</p>

    <div class="overflow-x-auto border rounded-xl bg-white">
      <table class="w-full text-sm font-inter">
        <thead class="bg-gray-50 text-left text-xs uppercase text-gray-500">
          <tr>
            <th class="p-3">Enunciado</th>
            <th class="p-3">Olimpíada</th>
            <th class="p-3">Assunto</th>
            <th class="p-3">Nível</th>
            <th class="p-3">Autor</th>
            <th class="p-3 text-right">Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="store.loading"><td colspan="6" class="p-6 text-center text-gray-500">Carregando…</td></tr>
          <tr v-else-if="store.items.length === 0"><td colspan="6" class="p-6 text-center text-gray-500">Nenhuma questão encontrada.</td></tr>
          <tr v-for="q in store.items" v-else :key="q.id" class="border-t align-top">
            <td class="p-3 max-w-md">{{ q.enunciado }}</td>
            <td class="p-3">{{ q.olimpiada?.nome ?? '—' }}</td>
            <td class="p-3">{{ q.assunto }}</td>
            <td class="p-3">{{ ROTULO_NIVEL[q.nivel_dificuldade] }}</td>
            <td class="p-3">{{ q.autor?.nickname ?? '—' }}</td>
            <td class="p-3">
              <div class="flex justify-end gap-1">
                <button class="p-1.5 rounded-lg border hover:bg-gray-100 disabled:opacity-30" :disabled="!podeEditar(q)" :title="podeEditar(q) ? 'Editar' : 'Apenas o autor ou um admin'" aria-label="Editar" @click="abrirEdicao(q)"><Pencil :size="14" /></button>
                <button class="p-1.5 rounded-lg border border-red-300 text-red-700 hover:bg-red-50 disabled:opacity-30" :disabled="!podeEditar(q)" aria-label="Excluir" @click="excluir(q)"><Trash2 :size="14" /></button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <Pagination :meta="store.meta" @change="store.load($event)" />

    <AppModal v-if="modalAberto" :titulo="form.id ? 'Editar questão' : 'Nova questão'" @close="modalAberto = false">
      <form class="flex flex-col gap-3 text-sm" @submit.prevent="salvar">
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label class="flex flex-col gap-1">Olimpíada
            <select v-model="form.olimpiada_id" :class="campo" required>
              <option value="" disabled>Selecione</option>
              <option v-for="o in olimpiadas.items" :key="o.id" :value="o.id">{{ o.nome }}</option>
            </select>
          </label>
          <label class="flex flex-col gap-1">Assunto
            <input v-model="form.assunto" :class="campo" required minlength="2" maxlength="60" />
          </label>
          <label class="flex flex-col gap-1">Nível
            <select v-model="form.nivel_dificuldade" :class="campo">
              <option v-for="(rotulo, valor) in ROTULO_NIVEL" :key="valor" :value="valor">{{ rotulo }}</option>
            </select>
          </label>
        </div>

        <label class="flex flex-col gap-1">Enunciado
          <textarea v-model="form.enunciado" :class="campo" rows="3" required minlength="10" maxlength="2000" />
        </label>

        <fieldset class="flex flex-col gap-2">
          <legend class="mb-1">Alternativas <span class="text-xs text-gray-500">(marque a correta; mínimo 2)</span></legend>
          <div v-for="(_, i) in form.textos" :key="i" class="flex items-center gap-2">
            <input v-model="form.correta" type="radio" :value="LETRAS[i]" :aria-label="`Alternativa ${LETRAS[i]} é a correta`" />
            <span class="uppercase font-bold w-4">{{ LETRAS[i] }}</span>
            <input v-model="form.textos[i]" :class="campo" :placeholder="`Texto da alternativa ${LETRAS[i].toUpperCase()}`" maxlength="500" />
          </div>
        </fieldset>

        <p v-if="erroForm" class="text-red-600 text-sm">{{ erroForm }}</p>

        <div class="flex justify-end gap-2">
          <button type="button" class="py-2 px-3 rounded-lg border" @click="modalAberto = false">Cancelar</button>
          <button type="submit" class="bg-elorepx-purple-700 text-white rounded-lg py-2 px-4 disabled:opacity-50" :disabled="salvando">{{ salvando ? 'Salvando…' : 'Salvar' }}</button>
        </div>
      </form>
    </AppModal>
  </section>
</template>
