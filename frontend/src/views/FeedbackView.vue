<script setup lang="ts">
import PageHeader from '@/components/ui/PageHeader.vue'
import { api, mensagemDeErro } from '@/services/http'
import { useAuthStore } from '@/stores/auth'
import { ref } from 'vue'

const auth = useAuthStore()
const mensagem = ref('')
const enviando = ref(false)
const enviado = ref(false)
const erro = ref<string | null>(null)

async function enviar() {
  enviando.value = true
  erro.value = null
  try {
    await api.post('/feedback', { mensagem: mensagem.value })
    enviado.value = true
    mensagem.value = ''
  } catch (err) {
    erro.value = mensagemDeErro(err)
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <section class="page-container mt-8 mb-12 flex flex-col gap-5 max-w-2xl">
    <PageHeader titulo="Fale com a gente" subtitulo="Sugestões, erros ou ideias de conteúdo? Elas ajudam o Elorepx a melhorar." />

    <p v-if="enviado" class="bg-green-50 border border-green-300 text-green-800 rounded-xl p-3 text-sm" role="status">
      Obrigado! Recebemos o seu feedback.
    </p>

    <form class="flex flex-col gap-3 font-inter text-sm" @submit.prevent="enviar">
      <label class="flex flex-col gap-1">Sua mensagem
        <textarea v-model="mensagem" rows="5" required minlength="5" maxlength="2000" class="w-full py-2 px-2 border-2 rounded-xl border-[#595959] outline-none bg-white" placeholder="Conte o que você achou…" />
      </label>
      <p class="text-xs text-gray-500">{{ auth.isAuthenticated ? `Enviando como ${auth.user?.nickname}.` : 'Você está enviando como anônimo.' }}</p>
      <p v-if="erro" class="text-red-600">{{ erro }}</p>
      <button type="submit" class="bg-elorepx-purple-700 text-white rounded-lg py-2 px-4 self-start disabled:opacity-50" :disabled="enviando">{{ enviando ? 'Enviando…' : 'Enviar feedback' }}</button>
    </form>
  </section>
</template>
