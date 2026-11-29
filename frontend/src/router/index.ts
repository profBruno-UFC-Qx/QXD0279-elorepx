import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";
import { useAuthStore, type UserRole } from "../stores/auth";

import CadastroView from "../views/CadastroView.vue";
import CientistasView from "../views/CientistasView.vue";
import HomeView from "../views/HomeView.vue";
import LoginView from "../views/LoginView.vue";
import OlimpiadasView from "../views/OlimpiadasView.vue";
import ProfileView from "../views/ProfileView.vue";
import RelatosView from "../views/RelatosView.vue";
import SimuladosView from "../views/SimuladosView.vue";

declare module "vue-router" {
  interface RouteMeta {
    requiresAuth?: boolean;
    roles?: UserRole[];
  }
}

const routes: RouteRecordRaw[] = [
  // Área pública
  { path: "/", name: "home", component: HomeView },
  { path: "/olimpiadas", name: "olimpiadas", component: OlimpiadasView },
  { path: "/cientistas", name: "cientistas", component: CientistasView },
  { path: "/relatos", name: "relatos", component: RelatosView },

  // Login e cadastro
  { path: "/login", name: "login", component: LoginView },
  { path: "/cadastro", name: "cadastro", component: CadastroView },

  // Área restrita (exige JWT)
  {
    path: "/simulados",
    name: "simulados",
    component: SimuladosView,
    meta: { requiresAuth: true },
  },
  {
    path: "/perfil",
    name: "perfil",
    component: ProfileView,
    meta: { requiresAuth: true },
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  const auth = useAuthStore();

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: "login", query: { redirect: to.fullPath } };
  }

  if (to.meta.roles && auth.user && !to.meta.roles.includes(auth.user.role)) {
    return { name: "home" };
  }

  return true;
});

export default router;