<script setup>
import { useLocale } from '../composables/useLocale'

defineProps({ links: { type: Object, required: true } })
const { t } = useLocale()
</script>

<template>
  <div class="flex flex-wrap gap-x-6 gap-y-3">
    <a v-for="(url, key) in links" :key="key" :href="url" target="_blank" rel="noopener" class="inline-link py-1 font-600">{{ t.links[key] }}</a>
  </div>
</template>
