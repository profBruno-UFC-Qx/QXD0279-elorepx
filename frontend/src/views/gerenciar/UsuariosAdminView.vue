<script setup lang="ts">
import PageHeader from '@/components/ui/PageHeader.vue'
import Pagination from '@/components/ui/Pagination.vue'
import { mensagemDeErro } from '@/services/http'
import { useAuthStore } from '@/stores/auth'
import { useUsuariosStore } from '@/stores/usuarios'
import { ROTULO_ROLE, type AuthUser, type Role } from '@/types'
import { Trash2 } from 'lucide-vue-next'
import { onMounted, ref } from 'vue'

const auth = useAuthStore()
const store = useUsuariosStore()
const erro = ref<string | null>(null)

onMounted(() => store.load(1))

async function trocarPapel(u: AuthUser, role: Role) {
  erro.value = null
  try {
    await store.alterarPapel(u.id, role)
  } catch (err) {
    erro.value = mensagemDeErro(err)
    await store.load() // devolve o select ao valor real
  }
}

async function excluir(u: AuthUser) {
  if (!window.confirm(`Excluir o usuário ${u.nickname}? O progresso dele será apagado.`)) return
  erro.value = null
  try {
    await store.remove(u.id)
  } catch (err) {
    erro.value = mensagemDeErro(err)
  }
}

const campo = 'py-2 px-2 border-2 rounded-xl border-[#595959] outline-none text-sm bg-white'
</script>

<template>
  <section class="page-container mt-8 mb-12 flex flex-col gap-5">
    <PageHeader titulo="Gerenciar usuários" subtitulo="Defina quem é aluno, professor ou administrador." />

    <form class="flex flex-wrap items-end gap-2 font-inter text-sm" @submit.prevent="store.load(1)">
      <label class="flex flex-col gap-1">Papel
        <select v-model="store.filtros.role" :class="campo">
          <option value="">Todos</option>
          <option v-for="(rotulo, valor) in ROTULO_ROLE" :key="valor" :value="valor">{{ rotulo }}</option>
        </select>
      </label>
      <label class="flex flex-col gap-1">Buscar por apelido ou e-mail
        <input v-model="store.filtros.search" :class="campo" placeholder="digite para buscar" />
      </label>
      <button class="bg-elorepx-purple-700 text-white rounded-lg py-2 px-3" type="submit">Filtrar</button>
    </form>

    <p v-if="erro || store.error" class="text-sm text-red-600">{{ erro ?? store.error }}</p>

    <div class="overflow-x-auto border rounded-xl bg-white">
      <table class="w-full text-sm font-inter">
        <thead class="bg-gray-50 text-left text-xs uppercase text-gray-500">
          <tr><th class="p-3">Apelido</th><th class="p-3">E-mail</th><th class="p-3">XP</th><th class="p-3">Papel</th><th class="p-3 text-right">Ações</th></tr>
        </thead>
        <tbody>
          <tr v-if="store.loading"><td colspan="5" class="p-6 text-center text-gray-500">Carregando…</td></tr>
          <tr v-for="u in store.items" v-else :key="u.id" class="border-t">
            <td class="p-3 font-bold">{{ u.nickname }} <span v-if="u.id === auth.user?.id" class="text-xs font-normal text-gray-500">(você)</span></td>
            <td class="p-3">{{ u.email }}</td>
            <td class="p-3">{{ u.xp }}</td>
            <td class="p-3">
              <select :value="u.role" :class="campo" :disabled="u.id === auth.user?.id" :aria-label="`Papel de ${u.nickname}`" @change="trocarPapel(u, ($event.target as HTMLSelectElement).value as Role)">
                <option v-for="(rotulo, valor) in ROTULO_ROLE" :key="valor" :value="valor">{{ rotulo }}</option>
              </select>
            </td>
            <td class="p-3"><div class="flex justify-end">
              <button class="p-1.5 rounded-lg border border-red-300 text-red-700 hover:bg-red-50 disabled:opacity-30" :disabled="u.id === auth.user?.id" aria-label="Excluir" @click="excluir(u)"><Trash2 :size="14" /></button>
            </div></td>
          </tr>
        </tbody>
      </table>
    </div>

    <Pagination :meta="store.meta" @change="store.load($event)" />
  </section>
</template>
