<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import illustration from '../assets/illustration.svg'
import { github } from '../data/i18n'
import { useLocale } from '../composables/useLocale'
import { gsap, MOTION_OK } from '../composables/motion'

const { t } = useLocale()
const root = ref()
const mm = gsap.matchMedia()

onMounted(() => {
  mm.add(MOTION_OK, () => {
    const scrollTrigger = { trigger: root.value, start: 'top bottom', end: 'bottom bottom', scrub: true }
    gsap.from('.disc', { scale: 0.55, ease: 'none', scrollTrigger })
    gsap.from('.person', { y: 90, ease: 'none', scrollTrigger })
  }, root.value)
})
onBeforeUnmount(() => mm.revert())
</script>

<template>
  <section id="contact" data-nav="contact" ref="root" class="contact page-x outline-none" tabindex="-1">
    <div>
      <h2 class="font-display font-bold text-5xl md:text-6xl xl:text-8xl leading-tight">{{ t.contact.title }}</h2>
      <ul class="mt-8 grid justify-items-start gap-4 text-xl">
        <li>
          <a :href="`mailto:${t.contact.email}`" class="inline-link">{{ t.contact.email }}</a>
        </li>
        <li><a :href="github" target="_blank" rel="noopener" class="inline-link">GitHub</a></li>
      </ul>
    </div>
    <div class="art">
      <div class="disc" />
      <img class="person" :src="illustration" alt="" loading="lazy">
    </div>
  </section>
</template>

<style scoped>
.contact { display: grid; gap: 56px; align-items: center; padding-block: 96px; border-top: 1px solid var(--line); }
.art { position: relative; display: grid; place-items: center; width: min(100%, 520px); margin-inline: auto; aspect-ratio: 1; }
.disc { position: absolute; inset: 0; border-radius: 50%; background: #e9c48a; }
.person { position: relative; width: 80%; }
@media (min-width: 768px) {
  .contact { grid-template-columns: 6fr 5fr; min-height: 100svh; }
}
</style>
