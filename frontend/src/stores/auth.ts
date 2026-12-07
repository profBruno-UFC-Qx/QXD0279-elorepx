import { api, mensagemDeErro } from '@/services/http'
import { tokenStorage } from '@/services/token'
import type { AuthUser, Role } from '@/types'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

interface AuthResponse { token: string; user: AuthUser }

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const token = ref<string | null>(tokenStorage.get())
  const loading = ref(false)
  const errorMessage = ref<string | null>(null)

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const role = computed<Role | null>(() => user.value?.role ?? null)
  const isAdmin = computed(() => role.value === 'admin')
  const podeGerenciarQuestoes = computed(() => role.value === 'professor' || role.value === 'admin')

  function hasRole(...roles: Role[]) {
    return !!role.value && roles.includes(role.value)
  }

  function setSession(data: AuthResponse) {
    token.value = data.token
    user.value = data.user
    tokenStorage.set(data.token)
  }

  function clearSession() {
    token.value = null
    user.value = null
    tokenStorage.clear()
  }

  async function restoreSession() {
    if (!token.value) return
    try {
      user.value = await api.get<AuthUser>('/auth/me')
    } catch {
      clearSession()
    }
  }
  
  let sessionReady: Promise<void> | null = null
  function ensureSessionRestored() {
    sessionReady ??= restoreSession()
    return sessionReady
  }

  async function authenticate(path: string, body: object) {
    loading.value = true
    errorMessage.value = null
    try {
      const data = await api.post<AuthResponse>(path, body)
      setSession(data)
      return data
    } catch (err) {
      errorMessage.value = mensagemDeErro(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const signUp = (email: string, password: string, nickname: string) => authenticate('/auth/register', { email, password, nickname })
  const signIn = (email: string, password: string) => authenticate('/auth/login', { email, password })

  async function signOut() {
    loading.value = true
    try {
      await api.post('/auth/logout')
    } catch {
      // mesmo que a API falhe, encerramos a sessão localmente
    } finally {
      clearSession()
      loading.value = false
    }
  }

  return { user, token, loading, errorMessage, isAuthenticated, role, isAdmin, podeGerenciarQuestoes, hasRole, clearSession, ensureSessionRestored, signUp, signIn, signOut }
})