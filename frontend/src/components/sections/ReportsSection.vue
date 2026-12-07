<script setup lang="ts">
import ReportCard from '@/components/cards/ReportCard.vue';
import TitlePrimary from '@/components/titles/TitlePrimary.vue';
import { useApiList } from '@/composables/useApiList';

const props = defineProps<{
  limite:number
}>()

interface Report {
  id: string,
  titulo: string,
  nome_aluno: string,
  texto: string,
  fonte_url: string,
  foto_url: string | null,
  fonte_nome: string
}

const { items: relatos, loading, error } = useApiList<Report>(`/relatos?limit=${props.limite}`)
</script>

<template>
  <section class="page-container mb-14">
    <TitlePrimary :texto="'Eles também começaram assim!'" class="mb-12" />

    <p v-if="loading">Carregando...</p>
    <p v-else-if="error">Não foi possível carregar os relatos agora. Tente novamente mais tarde</p>

    <div v-else class="grid grid-cols-[repeat(auto-fit,minmax(min(18rem,100%),1fr))] justify-items-center gap-15.75 md:gap-6">
      <ReportCard v-for="relato in relatos" :key="relato.id" :relato="relato" />
    </div>
  </section>
</template>