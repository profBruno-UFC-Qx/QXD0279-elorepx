import { useAuthStore } from '@/stores/auth'
import type { Role } from '@/types'
import { createRouter, createWebHistory } from 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    guestOnly?: boolean
    requiresAuth?: boolean
    roles?: Role[]
  }
}

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    // publico
    { path: '/', name: 'home', component: () => import('@/views/HomeView.vue') },
    { path: '/olimpiadas', name: 'olimpiadas', component: () => import('@/views/OlimpiadasView.vue') },
    { path: '/cientistas', name: 'cientistas', component: () => import('@/views/CientistasView.vue') },
    { path: '/relatos', name: 'relatos', component: () => import('@/views/RelatosView.vue') },
    { path: '/feedback', name: 'feedback', component: () => import('@/views/FeedbackView.vue') },
    { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue'), meta: { guestOnly: true } },
    { path: '/cadastro', name: 'cadastro', component: () => import('@/views/CadastroView.vue'), meta: { guestOnly: true } },

    // autenticado
    { path: '/simulados', name: 'simulados', component: () => import('@/views/SimuladosView.vue'), meta: { requiresAuth: true } },
    { path: '/perfil', name: 'perfil', component: () => import('@/views/ProfileView.vue'), meta: { requiresAuth: true } },

    // prof e admin
    { path: '/gerenciar/questoes', name: 'gerenciar-questoes', component: () => import('@/views/gerenciar/QuestoesAdminView.vue'), meta: { roles: ['professor', 'admin'] } },
    { path: '/desempenho', name: 'desempenho', component: () => import('@/views/gerenciar/DesempenhoView.vue'), meta: { roles: ['professor', 'admin'] } },

    // admin
    { path: '/gerenciar/olimpiadas', name: 'gerenciar-olimpiadas', component: () => import('@/views/gerenciar/OlimpiadasAdminView.vue'), meta: { roles: ['admin'] } },
    { path: '/gerenciar/usuarios', name: 'gerenciar-usuarios', component: () => import('@/views/gerenciar/UsuariosAdminView.vue'), meta: { roles: ['admin'] } },
    { path: '/gerenciar/feedbacks', name: 'gerenciar-feedbacks', component: () => import('@/views/gerenciar/FeedbacksAdminView.vue'), meta: { roles: ['admin'] } },

    { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
  ],
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  await auth.ensureSessionRestored()

  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { name: 'home' }
  }

  if ((to.meta.requiresAuth || to.meta.roles) && !auth.isAuthenticated) {
    // redirect: volta para a página que o usuário queria depois do login
    return { name: 'login', query: { redirect: to.fullPath, aviso: 'login-necessario' } }
  }

  if (to.meta.roles && !auth.hasRole(...to.meta.roles)) {
    return { name: 'home', query: { aviso: 'sem-permissao' } }
  }
})
