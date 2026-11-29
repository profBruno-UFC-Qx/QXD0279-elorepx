<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const auth = useAuthStore();

const nome = ref("");
const email = ref("");
const senha = ref("");

async function handleRegister() {
  const ok = await auth.register(nome.value, email.value, senha.value);
  if (ok) {
    router.push("/simulados");
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-4">
    <form @submit.prevent="handleRegister" class="w-full max-w-md bg-white p-6 rounded-xl shadow space-y-4">
      <h1 class="text-2xl font-bold">Criar conta no Elorepx</h1>

      <div>
        <label class="block text-sm font-medium mb-1">Nome completo</label>
        <input v-model="nome" type="text" required class="w-full border rounded px-3 py-2" />
      </div>

      <div>
        <label class="block text-sm font-medium mb-1">E-mail</label>
        <input v-model="email" type="email" required class="w-full border rounded px-3 py-2" />
      </div>

      <div>
        <label class="block text-sm font-medium mb-1">Senha</label>
        <input v-model="senha" type="password" minlength="6" required class="w-full border rounded px-3 py-2" />
      </div>

      <p v-if="auth.error" class="text-sm text-red-600">{{ auth.error }}</p>

      <button
        type="submit"
        :disabled="auth.loading"
        class="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700 disabled:opacity-50"
      >
        {{ auth.loading ? "Cadastrando..." : "Cadastrar" }}
      </button>

      <p class="text-sm text-center">
        Já possui conta?
        <router-link to="/login" class="text-blue-600 underline">Fazer login</router-link>
      </p>
    </form>
  </div>
</template>