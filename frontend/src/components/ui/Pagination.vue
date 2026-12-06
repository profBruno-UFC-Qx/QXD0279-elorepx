<script setup lang="ts">
import type { PageMeta } from '@/types';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';

defineProps<{ meta: PageMeta }>()
const emit = defineEmits<{ change: [page: number] }>()
</script>

<template>
  <nav class="flex items-center justify-between gap-3 text-sm font-inter" aria-label="Paginação">
    <span class="text-gray-500 text-xs">{{ meta.total }} {{ meta.total === 1 ? 'registro' : 'registros' }}</span>
    <div class="flex items-center gap-2">
      <button
        class="p-1.5 rounded-lg border disabled:opacity-40 hover:bg-gray-100"
        :disabled="meta.page <= 1"
        aria-label="Página anterior"
        @click="emit('change', meta.page - 1)"
      >
        <ChevronLeft :size="16" />
      </button>
      <span class="text-xs">Página {{ meta.page }} de {{ meta.totalPages }}</span>
      <button
        class="p-1.5 rounded-lg border disabled:opacity-40 hover:bg-gray-100"
        :disabled="meta.page >= meta.totalPages"
        aria-label="Próxima página"
        @click="emit('change', meta.page + 1)"
      >
        <ChevronRight :size="16" />
      </button>
    </div>
  </nav>
</template>
