<script setup lang="ts">
defineProps<{ titulo: string; subtitulo?: string }>()
</script>

<template>
  <div class="flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 class="font-display text-2xl text-elorepx-purple-600 md:text-3xl">{{ titulo }}</h1>
      <p v-if="subtitulo" class="text-sm text-gray-600 font-inter">{{ subtitulo }}</p>
    </div>
    <slot />
  </div>
</template>
