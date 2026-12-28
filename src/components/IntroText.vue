<script setup>
/**
 * 自介文字：隨滾動逐字由淡變深。
 * 進度只靠外層的 --p（0~1），每個字用自己的 --i 換算透明度，
 * 所以切換語言、字數改變都不必重建動畫。英文以單字、中文以單字元為單位。
 */
import { computed } from 'vue'
import { useLocale } from '../composables/useLocale'

const { t, locale } = useLocale()
// 去掉原始碼縮排，只留下換行
const body = computed(() => t.value.about.body.replace(/\s*\n\s*/g, '\n'))
const tokens = computed(() => body.value.match(locale.value === 'zh' ? /[A-Za-z]+|\s+|./g : /\S+\s*/g))
</script>

<template>
  <div class="intro">
    <h2 class="name">{{ t.about.title }}</h2>
    <p class="sr-only">{{ body }}</p>
    <p class="text" :style="{ '--n': tokens.length }" aria-hidden="true">
      <span v-for="(token, i) in tokens" :key="`${locale}-${i}`" :style="{ '--i': i }">{{ token }}</span>
    </p>
    <a href="#contact" class="inline-link contact">{{ t.nav.contact }}</a>
  </div>
</template>

<style scoped>
.intro { --p: 1; }
.name { font-family: var(--font-display); font-weight: 700; font-size: clamp(2.25rem, min(4.4vw, 8svh), 5rem); line-height: 1.15; letter-spacing: -0.02em; }
.text { margin-top: 0.8em; font-size: clamp(1.125rem, min(2.1vw, 3.7svh), 2.5rem); line-height: 1.45; font-weight: 500; white-space: pre-line; }
/* 同時約有 6 個字在變色，邊緣才會柔和 */
.text span { opacity: clamp(0.16, (var(--p) * (var(--n) + 6) - var(--i)) / 6, 1); }
.contact { display: inline-block; margin-top: 1.5em; font-weight: 600; }
</style>
