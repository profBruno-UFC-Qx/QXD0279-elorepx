<script setup lang="ts">
import { X } from 'lucide-vue-next';

defineProps<{ titulo: string }>()
const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <div class="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/50 p-4" @click.self="emit('close')">
    <div role="dialog" aria-modal="true" :aria-label="titulo" class="bg-white rounded-xl w-full max-w-2xl my-8 p-5 shadow-xl font-inter">
      <header class="flex items-center justify-between mb-4">
        <h3 class="font-display text-lg text-elorepx-purple-600">{{ titulo }}</h3>
        <button class="p-1 rounded hover:bg-gray-100" aria-label="Fechar" @click="emit('close')"><X :size="18" /></button>
      </header>
      <slot />
    </div>
  </div>
</template>
