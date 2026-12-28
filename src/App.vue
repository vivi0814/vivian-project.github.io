<script setup>
import { nextTick, onMounted, watch } from 'vue'
import AppHeader from './components/AppHeader.vue'
import LaptopJourney from './components/LaptopJourney.vue'
import WorkSection from './components/WorkSection.vue'
import IntroText from './components/IntroText.vue'
import ContactSection from './components/ContactSection.vue'
import CustomCursor from './components/CustomCursor.vue'
import { useSmoothScroll } from './composables/useSmoothScroll'
import { useReducedMotion } from './composables/useReducedMotion'
import { useLocale } from './composables/useLocale'
import { ScrollTrigger } from './composables/motion'

useSmoothScroll()
const reduced = useReducedMotion()
const { t, locale } = useLocale()

// 帶錨點進站時，瀏覽器找目標的時間可能早於 Vue 掛載，所以掛載後補捲一次
onMounted(() => {
  if (location.hash && scrollY === 0) document.getElementById(location.hash.slice(1))?.scrollIntoView()
})

// 中英文高度不同，切換後要重算觸發點；字型載入完也一樣
watch(locale, () => nextTick(() => ScrollTrigger.refresh()))
document.fonts?.ready.then(() => ScrollTrigger.refresh())
</script>

<template>
  <a href="#work" class="skip">{{ t.skip }}</a>
  <AppHeader />
  <main>
    <LaptopJourney :key="String(reduced)" :animated="!reduced" />
    <!-- 減少動態效果：自介與作品改成一般的靜態區塊 -->
    <template v-if="reduced">
      <section id="about" data-nav="about" class="page-x py-24 max-w-5xl outline-none" tabindex="-1"><IntroText /></section>
      <WorkSection />
    </template>
    <ContactSection />
  </main>
  <footer class="page-x py-8 border-t border-line text-sm text-muted">
    &copy; {{ new Date().getFullYear() }} {{ t.footer }}
  </footer>
  <CustomCursor />
</template>

<style scoped>
.skip {
  position: fixed;
  z-index: 60;
  top: 8px;
  left: 8px;
  padding: 8px 16px;
  background: var(--accent);
  color: var(--on-accent);
  transform: translateY(-200%);
}
.skip:focus { transform: none; }
</style>
