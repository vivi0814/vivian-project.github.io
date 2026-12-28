<script setup>
// 靜態作品列表：只在使用者開啟「減少動態效果」時取代筆電旅程
import { projects } from '../data/projects'
import { useLocale } from '../composables/useLocale'
import ProjectLinks from './ProjectLinks.vue'

const { t, locale } = useLocale()
</script>

<template>
  <section id="work" data-nav="work" class="page-x py-24 outline-none" tabindex="-1">
    <h2 class="font-display font-bold text-5xl md:text-7xl">{{ t.work.title }}</h2>
    <div class="mt-14 grid gap-20">
      <article v-for="p in projects" :key="p.id" class="item">
        <div class="frame"><img :src="p.image" :width="p.size[0]" :height="p.size[1]" alt="" loading="lazy"></div>
        <div>
          <h3 class="font-display font-bold text-4xl leading-tight">{{ p.title[locale] }}</h3>
          <p class="mt-4 text-lg max-w-[36ch]">{{ p.desc[locale] }}</p>
          <ul class="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-muted">
            <li v-for="s in p.skills" :key="s">{{ s }}</li>
          </ul>
          <ProjectLinks v-if="p.links.demo" class="mt-7" :links="p.links" />
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.item { display: grid; gap: 28px; }
.frame { aspect-ratio: 16 / 10; overflow: hidden; border-radius: 6px; border: 1px solid var(--line); }
.frame img { width: 100%; height: auto; }
@media (min-width: 768px) {
  .item { grid-template-columns: minmax(0, 7fr) minmax(0, 4fr); gap: 6vw; align-items: center; }
}
</style>
