<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore, type UserRole } from "../stores/auth";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3333/api";
const auth = useAuthStore();
const router = useRouter();

const carregandoPerfil = ref(true);
const erroPerfil = ref<string | null>(null);
const usuarios = ref<Array<{ id: number; nome: string; email: string; role: UserRole }>>([]);

async function carregarPerfil() {
  carregandoPerfil.value = true;
  erroPerfil.value = null;

  try {
    if (!auth.token) {
      erroPerfil.value = "Sessão não encontrada. Faça login novamente.";
      return;
    }

    const res = await fetch(`${API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${auth.token}`,
      },
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      erroPerfil.value = data.message || `Erro ao carregar perfil (HTTP ${res.status}).`;
      return;
    }

    const data = await res.json();
    if (data.user) {
      auth.user = data.user;
    }

    if (auth.isAdmin) {
      await carregarUsuarios();
    }
  } catch (err) {
    erroPerfil.value =
      err instanceof Error ? err.message : "Falha de comunicação com o servidor.";
  } finally {
    // Garante que a mensagem "Carregando perfil..." nunca fique presa
    carregandoPerfil.value = false;
  }
}

async function carregarUsuarios() {
  if (!auth.token) return;
  const res = await fetch(`${API_URL}/auth/users`, {
    headers: { Authorization: `Bearer ${auth.token}` },
  });
  if (res.ok) {
    const data = await res.json();
    usuarios.value = data.users || [];
  }
}

async function alterarPapel(userId: number, role: UserRole) {
  if (!auth.token) return;
  const res = await fetch(`${API_URL}/auth/users/${userId}/role`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${auth.token}`,
    },
    body: JSON.stringify({ role }),
  });
  if (res.ok) {
    await carregarUsuarios();
  }
}

async function sair() {
  await auth.logout();
  router.push("/login");
}

onMounted(() => {
  carregarPerfil();
});

const editNome = ref("");
const editEmail = ref("");

// Dentro de carregarPerfil(), após preencher auth.user:
// editNome.value = data.user.nome;
// editEmail.value = data.user.email;

async function salvarMeuPerfil() {
  if (!auth.token || !auth.user) return;
  const res = await fetch(`${API_URL}/auth/users/${auth.user.id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${auth.token}`,
    },
    body: JSON.stringify({ nome: editNome.value, email: editEmail.value }),
  });
  const data = await res.json();
  if (res.ok && data.user) {
    auth.user = data.user;
  } else {
    erroPerfil.value = data.message || "Erro ao atualizar perfil";
  }
}

async function excluirUsuario(userId: number, propriaConta: boolean) {
  if (!auth.token) return;
  const res = await fetch(`${API_URL}/auth/users/${userId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${auth.token}` },
  });
  if (res.ok) {
    if (propriaConta) {
      await auth.logout();
      router.push("/login");
    } else {
      await carregarUsuarios();
    }
  }
}

</script>

<template>
  <div class="max-w-4xl mx-auto p-6 space-y-6">
    <div v-if="carregandoPerfil" class="p-4 text-gray-600">
      Carregando perfil...
    </div>

    <div v-else-if="erroPerfil" class="p-4 bg-red-100 text-red-700 rounded space-y-2">
      <p>{{ erroPerfil }}</p>
      <router-link to="/login" class="inline-block underline font-medium">
        Ir para o login
      </router-link>
    </div>

    <div v-else-if="auth.user" class="bg-white p-6 rounded-xl shadow space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold">{{ auth.user.nome }}</h1>
          <p class="text-sm text-gray-600">{{ auth.user.email }}</p>
          <p class="text-sm mt-1">
            Papel: <strong>{{ auth.user.role }}</strong> | XP: <strong>{{ auth.user.xp }}</strong>
          </p>
        </div>

        <form @submit.prevent="salvarMeuPerfil" class="pt-4 border-t grid grid-cols-1 md:grid-cols-3 gap-3">
          <input v-model="editNome" placeholder="Seu nome" required class="border rounded px-3 py-2" />
          <input v-model="editEmail" type="email" placeholder="Seu e-mail" required class="border rounded px-3 py-2" />
          <div class="flex gap-2">
            <button type="submit" class="bg-blue-600 text-white px-4 py-2 rounded font-medium">
              Atualizar Perfil
            </button>
            <button type="button" @click="excluirUsuario(auth.user!.id, true)" class="bg-red-100 text-red-700 px-3 py-2 rounded">
              Excluir Conta
            </button>
          </div>
        </form>

        <button
          @click="sair"
          class="bg-red-600 text-white px-4 py-2 rounded font-medium hover:bg-red-700"
        >
          Sair (Logout)
        </button>
      </div>

      <div v-if="auth.isAdmin" class="pt-4 border-t space-y-3">
        <h2 class="text-lg font-semibold">Gerenciar Usuários e Papéis (Admin)</h2>
        <div
          v-for="u in usuarios"
          :key="u.id"
          class="flex items-center justify-between border rounded p-3"
        >
          <div>
            <p class="font-medium">{{ u.nome }} <span class="text-xs text-gray-500">({{ u.email }})</span></p>
          </div>
          <select
            :value="u.role"
            @change="alterarPapel(u.id, ($event.target as HTMLSelectElement).value as UserRole)"
            class="border rounded px-2 py-1 text-sm"
          >
            <option value="USER">USER</option>
            <option value="EDITOR">EDITOR</option>
            <option value="ADMIN">ADMIN</option>
          </select>

          <div class="flex items-center gap-2">
          <select
            :value="u.role"
            @change="alterarPapel(u.id, ($event.target as HTMLSelectElement).value as UserRole)"
            class="border rounded px-2 py-1 text-sm"
          >
            <option value="USER">USER</option>
            <option value="EDITOR">EDITOR</option>
            <option value="ADMIN">ADMIN</option>
          </select>
          <button
            v-if="u.id !== auth.user?.id"
            @click="excluirUsuario(u.id, false)"
            class="bg-red-600 text-white text-xs px-2.5 py-1 rounded"
          >
            Excluir
          </button>
        </div>
        </div>
      </div>
    </div>
  </div>
</template>