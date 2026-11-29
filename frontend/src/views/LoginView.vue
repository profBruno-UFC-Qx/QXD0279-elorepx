<script setup lang="ts">
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();

const email = ref("");
const senha = ref("");

async function handleLogin() {
  const ok = await auth.login(email.value, senha.value);
  if (ok) {
    const redirect = (route.query.redirect as string) || "/simulados";
    router.push(redirect);
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-4">
    <form @submit.prevent="handleLogin" class="w-full max-w-md bg-white p-6 rounded-xl shadow space-y-4">
      <h1 class="text-2xl font-bold">Entrar no Elorepx</h1>

      <div>
        <label class="block text-sm font-medium mb-1">E-mail</label>
        <input v-model="email" type="email" required class="w-full border rounded px-3 py-2" />
      </div>

      <div>
        <label class="block text-sm font-medium mb-1">Senha</label>
        <input v-model="senha" type="password" required class="w-full border rounded px-3 py-2" />
      </div>

      <p v-if="auth.error" class="text-sm text-red-600">{{ auth.error }}</p>

      <button
        type="submit"
        :disabled="auth.loading"
        class="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700 disabled:opacity-50"
      >
        {{ auth.loading ? "Entrando..." : "Entrar" }}
      </button>

      <p class="text-sm text-center">
        Ainda não tem conta?
        <router-link to="/cadastro" class="text-blue-600 underline">Cadastre-se</router-link>
      </p>
    </form>
  </div>
</template>