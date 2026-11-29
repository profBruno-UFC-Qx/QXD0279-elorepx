import { defineStore } from "pinia";
import { computed, ref } from "vue";

export type UserRole = "ADMIN" | "EDITOR" | "USER";

export interface AuthUser {
  id: number;
  nome: string;
  email: string;
  role: UserRole;
  xp: number;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3333/api";
const TOKEN_KEY = "elorepx_jwt_token";
const USER_KEY = "elorepx_auth_user";

export const useAuthStore = defineStore("auth", () => {
  const token = ref<string | null>(localStorage.getItem(TOKEN_KEY));
  const user = ref<AuthUser | null>(
    localStorage.getItem(USER_KEY)
      ? (JSON.parse(localStorage.getItem(USER_KEY) as string) as AuthUser)
      : null
  );
  const loading = ref(false);
  const error = ref<string | null>(null);

  const isAuthenticated = computed(() => Boolean(token.value && user.value));
  const isAdmin = computed(() => user.value?.role === "ADMIN");
  const isEditorOrAdmin = computed(
    () => user.value?.role === "ADMIN" || user.value?.role === "EDITOR"
  );

  function persistSession(newToken: string, newUser: AuthUser) {
    token.value = newToken;
    user.value = newUser;
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
  }

  function clearSession() {
    token.value = null;
    user.value = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  async function login(email: string, senha: string) {
    loading.value = true;
    error.value = null;
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Falha no login");
      }
      persistSession(data.token, data.user);
      return true;
    } catch (err) {
      error.value = err instanceof Error ? err.message : "Erro inesperado";
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function register(nome: string, email: string, senha: string) {
    loading.value = true;
    error.value = null;
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, senha }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Falha no cadastro");
      }
      persistSession(data.token, data.user);
      return true;
    } catch (err) {
      error.value = err instanceof Error ? err.message : "Erro inesperado";
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function logout() {
    if (token.value) {
      try {
        await fetch(`${API_URL}/auth/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token.value}` },
        });
      } catch {
        // Ignora erro de rede ao limpar sessão local
      }
    }
    clearSession();
  }

  function canManageRecord(ownerId?: number) {
    if (!user.value) return false;
    if (user.value.role === "ADMIN" || user.value.role === "EDITOR") return true;
    return ownerId !== undefined && user.value.id === ownerId;
  }

  async function initSessionListener() {
    if (!token.value) return;
    try {
      const res = await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token.value}` },
      });
      if (!res.ok) {
        clearSession();
        return;
      }
      const data = await res.json();
      if (data.user) {
        user.value = data.user;
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      }
    } catch {
      // Mantém sessão local se o backend ainda não respondeu na inicialização
    }
  }

  return {
    token,
    user,
    loading,
    error,
    isAuthenticated,
    isAdmin,
    isEditorOrAdmin,
    initSessionListener,
    login,
    register,
    logout,
    canManageRecord,
  };
});