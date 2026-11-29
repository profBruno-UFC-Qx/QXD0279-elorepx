<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useAuthStore } from "../stores/auth";

interface Questao {
  id: number;
  enunciado: string;
  alternativas: string[];
  respostaCorreta: string;
  dificuldade: "FACIL" | "MEDIO" | "DIFICIL";
  autor: { id: number; nome: string };
}

interface Simulado {
  id: number;
  titulo: string;
  olimpiada: string;
  tema: string;
  dificuldade: "FACIL" | "MEDIO" | "DIFICIL";
  criador: { id: number; nome: string };
  questoes?: Questao[];
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3333/api";
const auth = useAuthStore();

const simulados = ref<Simulado[]>([]);
const page = ref(1);
const limit = ref(4);
const totalPages = ref(1);

// Filtros
const filtroOlimpiada = ref("");
const filtroTema = ref("");
const filtroDificuldade = ref("");

// Formulário de Simulado (Entidade Pai)
const editandoSimuladoId = ref<number | null>(null);
const formSimulado = ref({
  titulo: "",
  olimpiada: "OBA",
  tema: "",
  dificuldade: "MEDIO" as "FACIL" | "MEDIO" | "DIFICIL",
});

// Simulado selecionado para gerenciar Questões (Entidade Dependente)
const simuladoSelecionado = ref<Simulado | null>(null);
const questoes = ref<Questao[]>([]);
const editandoQuestaoId = ref<number | null>(null);
const formQuestao = ref({
  enunciado: "",
  altA: "",
  altB: "",
  altC: "",
  altD: "",
  respostaCorreta: "",
  dificuldade: "MEDIO" as "FACIL" | "MEDIO" | "DIFICIL",
});

const mensagemErro = ref<string | null>(null);

function authHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${auth.token}`,
  };
}

async function carregarSimulados(novaPagina = page.value) {
  mensagemErro.value = null;
  page.value = novaPagina;
  const params = new URLSearchParams({
    page: String(page.value),
    limit: String(limit.value),
  });
  if (filtroOlimpiada.value) params.set("olimpiada", filtroOlimpiada.value);
  if (filtroTema.value) params.set("tema", filtroTema.value);
  if (filtroDificuldade.value) params.set("dificuldade", filtroDificuldade.value);

  const res = await fetch(`${API_URL}/simulados?${params.toString()}`);
  const data = await res.json();
  simulados.value = data.data || [];
  totalPages.value = data.meta?.totalPages || 1;
}

async function salvarSimulado() {
  mensagemErro.value = null;
  const url = editandoSimuladoId.value
    ? `${API_URL}/simulados/${editandoSimuladoId.value}`
    : `${API_URL}/simulados`;
  const method = editandoSimuladoId.value ? "PUT" : "POST";

  const res = await fetch(url, {
    method,
    headers: authHeaders(),
    body: JSON.stringify(formSimulado.value),
  });
  const data = await res.json();
  if (!res.ok) {
    mensagemErro.value = data.message || "Erro ao salvar simulado";
    return;
  }

  editandoSimuladoId.value = null;
  formSimulado.value = { titulo: "", olimpiada: "OBA", tema: "", dificuldade: "MEDIO" };
  await carregarSimulados(1);
}

function iniciarEdicaoSimulado(s: Simulado) {
  editandoSimuladoId.value = s.id;
  formSimulado.value = {
    titulo: s.titulo,
    olimpiada: s.olimpiada,
    tema: s.tema,
    dificuldade: s.dificuldade,
  };
}

async function excluirSimulado(id: number) {
  mensagemErro.value = null;
  const res = await fetch(`${API_URL}/simulados/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) {
    mensagemErro.value = data.message || "Erro ao excluir simulado";
    return;
  }
  if (simuladoSelecionado.value?.id === id) {
    simuladoSelecionado.value = null;
    questoes.value = [];
  }
  await carregarSimulados(page.value);
}

async function abrirQuestoes(s: Simulado) {
  simuladoSelecionado.value = s;
  editandoQuestaoId.value = null;
  const res = await fetch(`${API_URL}/simulados/${s.id}/questoes`);
  const data = await res.json();
  questoes.value = data.questoes || [];
}

async function salvarQuestao() {
  if (!simuladoSelecionado.value) return;
  mensagemErro.value = null;

  const payload = {
    enunciado: formQuestao.value.enunciado,
    alternativas: [
      formQuestao.value.altA,
      formQuestao.value.altB,
      formQuestao.value.altC,
      formQuestao.value.altD,
    ],
    respostaCorreta: formQuestao.value.respostaCorreta,
    dificuldade: formQuestao.value.dificuldade,
  };

  const url = editandoQuestaoId.value
    ? `${API_URL}/simulados/questoes/${editandoQuestaoId.value}`
    : `${API_URL}/simulados/${simuladoSelecionado.value.id}/questoes`;
  const method = editandoQuestaoId.value ? "PUT" : "POST";

  const res = await fetch(url, {
    method,
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    mensagemErro.value = data.message || "Erro ao salvar questão";
    return;
  }

  editandoQuestaoId.value = null;
  formQuestao.value = {
    enunciado: "",
    altA: "",
    altB: "",
    altC: "",
    altD: "",
    respostaCorreta: "",
    dificuldade: "MEDIO",
  };
  await abrirQuestoes(simuladoSelecionado.value);
  await carregarSimulados(page.value);
}

function iniciarEdicaoQuestao(q: Questao) {
  editandoQuestaoId.value = q.id;
  formQuestao.value = {
    enunciado: q.enunciado,
    altA: q.alternativas[0] || "",
    altB: q.alternativas[1] || "",
    altC: q.alternativas[2] || "",
    altD: q.alternativas[3] || "",
    respostaCorreta: q.respostaCorreta,
    dificuldade: q.dificuldade,
  };
}

async function excluirQuestao(id: number) {
  if (!simuladoSelecionado.value) return;
  const res = await fetch(`${API_URL}/simulados/questoes/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) {
    mensagemErro.value = data.message || "Erro ao excluir questão";
    return;
  }
  await abrirQuestoes(simuladoSelecionado.value);
  await carregarSimulados(page.value);
}

onMounted(() => {
  carregarSimulados(1);
});
</script>

<template>
  <!-- <Header /> -->
  <main class="max-w-6xl mx-auto p-6 space-y-8">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold">Simulados e Questões</h1>
        <p class="text-sm text-gray-600">
          Logado como <strong>{{ auth.user?.nome }}</strong> ({{ auth.user?.role }})
        </p>
      </div>
    </div>

    <p v-if="mensagemErro" class="p-3 bg-red-100 text-red-700 rounded">
      {{ mensagemErro }}
    </p>

    <!-- Formulário CRUD de Simulado -->
    <section class="bg-white p-5 rounded-xl shadow space-y-4">
      <h2 class="text-lg font-semibold">
        {{ editandoSimuladoId ? "Editar Simulado" : "Novo Simulado" }}
      </h2>
      <form @submit.prevent="salvarSimulado" class="grid grid-cols-1 md:grid-cols-4 gap-3">
        <input v-model="formSimulado.titulo" placeholder="Título do simulado" required class="border rounded px-3 py-2" />
        <select v-model="formSimulado.olimpiada" class="border rounded px-3 py-2">
          <option value="OBA">OBA</option>
          <option value="OBFEP">OBFEP</option>
          <option value="ONC">ONC</option>
          <option value="ONQ">ONQ</option>
        </select>
        <input v-model="formSimulado.tema" placeholder="Tema (ex: Astronomia)" required class="border rounded px-3 py-2" />
        <select v-model="formSimulado.dificuldade" class="border rounded px-3 py-2">
          <option value="FACIL">Fácil</option>
          <option value="MEDIO">Médio</option>
          <option value="DIFICIL">Difícil</option>
        </select>
        <div class="md:col-span-4 flex gap-2">
          <button type="submit" class="bg-blue-600 text-white px-4 py-2 rounded font-medium">
            {{ editandoSimuladoId ? "Salvar Alterações" : "Criar Simulado" }}
          </button>
          <button
            v-if="editandoSimuladoId"
            type="button"
            @click="editandoSimuladoId = null"
            class="border px-4 py-2 rounded"
          >
            Cancelar
          </button>
        </div>
      </form>
    </section>

    <!-- Filtros e Listagem Paginada -->
    <section class="bg-white p-5 rounded-xl shadow space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
        <select v-model="filtroOlimpiada" @change="carregarSimulados(1)" class="border rounded px-3 py-2">
          <option value="">Todas as olimpíadas</option>
          <option value="OBA">OBA</option>
          <option value="OBFEP">OBFEP</option>
          <option value="ONC">ONC</option>
          <option value="ONQ">ONQ</option>
        </select>
        <input
          v-model="filtroTema"
          @input="carregarSimulados(1)"
          placeholder="Filtrar por tema..."
          class="border rounded px-3 py-2"
        />
        <select v-model="filtroDificuldade" @change="carregarSimulados(1)" class="border rounded px-3 py-2">
          <option value="">Todas as dificuldades</option>
          <option value="FACIL">Fácil</option>
          <option value="MEDIO">Médio</option>
          <option value="DIFICIL">Difícil</option>
        </select>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div v-for="s in simulados" :key="s.id" class="border rounded-lg p-4 space-y-2">
          <div class="flex justify-between items-start">
            <div>
              <span class="text-xs font-bold uppercase bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                {{ s.olimpiada }} • {{ s.dificuldade }}
              </span>
              <h3 class="text-lg font-bold mt-1">{{ s.titulo }}</h3>
              <p class="text-sm text-gray-600">Tema: {{ s.tema }} | Criador: {{ s.criador?.nome }}</p>
              <p class="text-xs text-gray-500">Questões vinculadas: {{ s.questoes?.length || 0 }}</p>
            </div>
          </div>

          <div class="flex flex-wrap gap-2 pt-2">
            <button @click="abrirQuestoes(s)" class="bg-emerald-600 text-white text-sm px-3 py-1 rounded">
              Gerenciar Questões
            </button>
            <button
              v-if="auth.canManageRecord(s.criador?.id)"
              @click="iniciarEdicaoSimulado(s)"
              class="bg-amber-500 text-white text-sm px-3 py-1 rounded"
            >
              Editar
            </button>
            <button
              v-if="auth.canManageRecord(s.criador?.id)"
              @click="excluirSimulado(s.id)"
              class="bg-red-600 text-white text-sm px-3 py-1 rounded"
            >
              Excluir
            </button>
          </div>
        </div>
      </div>

      <!-- Controles de Paginação -->
      <div class="flex items-center justify-between pt-3 border-t">
        <button
          :disabled="page <= 1"
          @click="carregarSimulados(page - 1)"
          class="px-3 py-1 border rounded disabled:opacity-40"
        >
          Anterior
        </button>
        <span class="text-sm">Página {{ page }} de {{ totalPages }}</span>
        <button
          :disabled="page >= totalPages"
          @click="carregarSimulados(page + 1)"
          class="px-3 py-1 border rounded disabled:opacity-40"
        >
          Próxima
        </button>
      </div>
    </section>

    <!-- CRUD da Entidade Dependente: Questões do Simulado Selecionado -->
    <section v-if="simuladoSelecionado" class="bg-white p-5 rounded-xl shadow space-y-4">
      <h2 class="text-lg font-bold">
        Questões do Simulado: {{ simuladoSelecionado.titulo }}
      </h2>

      <form @submit.prevent="salvarQuestao" class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input v-model="formQuestao.enunciado" placeholder="Enunciado da questão" required class="md:col-span-2 border rounded px-3 py-2" />
        <input v-model="formQuestao.altA" placeholder="Alternativa A" required class="border rounded px-3 py-2" />
        <input v-model="formQuestao.altB" placeholder="Alternativa B" required class="border rounded px-3 py-2" />
        <input v-model="formQuestao.altC" placeholder="Alternativa C" required class="border rounded px-3 py-2" />
        <input v-model="formQuestao.altD" placeholder="Alternativa D" required class="border rounded px-3 py-2" />
        <input v-model="formQuestao.respostaCorreta" placeholder="Texto exato da resposta correta" required class="border rounded px-3 py-2" />
        <select v-model="formQuestao.dificuldade" class="border rounded px-3 py-2">
          <option value="FACIL">Fácil</option>
          <option value="MEDIO">Médio</option>
          <option value="DIFICIL">Difícil</option>
        </select>
        <div class="md:col-span-2 flex gap-2">
          <button type="submit" class="bg-emerald-600 text-white px-4 py-2 rounded font-medium">
            {{ editandoQuestaoId ? "Atualizar Questão" : "Adicionar Questão" }}
          </button>
          <button
            v-if="editandoQuestaoId"
            type="button"
            @click="editandoQuestaoId = null"
            class="border px-4 py-2 rounded"
          >
            Cancelar
          </button>
        </div>
      </form>

      <div class="space-y-3">
        <div v-for="q in questoes" :key="q.id" class="border rounded p-3 space-y-1">
          <p class="font-semibold">{{ q.enunciado }}</p>
          <ul class="list-disc pl-5 text-sm text-gray-700">
            <li v-for="(alt, idx) in q.alternativas" :key="idx">
              {{ alt }} <span v-if="alt === q.respostaCorreta" class="text-emerald-700 font-bold">(Correta)</span>
            </li>
          </ul>
          <p class="text-xs text-gray-500">Autor: {{ q.autor?.nome }}</p>
          <div v-if="auth.canManageRecord(q.autor?.id)" class="flex gap-2 pt-1">
            <button @click="iniciarEdicaoQuestao(q)" class="text-xs bg-amber-500 text-white px-2 py-1 rounded">
              Editar
            </button>
            <button @click="excluirQuestao(q.id)" class="text-xs bg-red-600 text-white px-2 py-1 rounded">
              Excluir
            </button>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>