<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useLocale } from '../composables/useLocale'
import { useTheme } from '../composables/useTheme'

const { t, locale, toggleLocale } = useLocale()
const { theme, nextTheme } = useTheme()

// 目前所在區塊：畫面中線落在哪個 section 就標示哪個
const active = ref('')
let observer
onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) active.value = e.target.dataset.nav
    }),
    { rootMargin: '-50% 0px -50% 0px' },
  )
  document.querySelectorAll('[data-nav]').forEach((el) => observer.observe(el))
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <header class="header page-x">
    <a href="#top" class="font-display font-bold text-xl">Vivian</a>
    <nav :aria-label="t.nav.main" class="flex items-center gap-1 sm:gap-4 text-sm sm:text-base">
      <a
        v-for="id in ['about', 'work', 'contact']"
        :key="id"
        v-magnetic
        :href="`#${id}`"
        class="item"
        :class="{ 'is-active': active === id, 'wide-only': id === 'contact' }"
        :aria-current="active === id ? 'location' : undefined"
      >{{ t.nav[id] }}</a>
      <button v-magnetic type="button" class="item" :aria-label="t.langLabel" @click="toggleLocale">
        <span :class="locale === 'en' ? 'text-fg' : 'text-muted'">EN</span>
        <span class="text-muted"> / </span>
        <span :class="locale === 'zh' ? 'text-fg' : 'text-muted'">中</span>
      </button>
      <button
        v-magnetic
        type="button"
        class="item inline-flex items-center gap-2"
        :aria-label="`${t.themeLabel} ${t.themes[theme]}`"
        @click="nextTheme"
      >
        <span class="swatch" />
        <span class="hidden sm:inline">{{ t.themes[theme] }}</span>
      </button>
    </nav>
  </header>
</template>

<style scoped>
.header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 50;
  height: var(--header-h);
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  backdrop-filter: blur(10px);
  transition: background-color 0.5s;
}
/* 高度 44px，手機好點 */
.item {
  min-height: 44px;
  padding: 0 10px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}
/* 手機放不下三個頁籤，聯絡改由自介下方的連結進入 */
@media (max-width: 639px) { .item.wide-only { display: none; } }
a.item { background: linear-gradient(var(--accent), var(--accent)) 50% 32px / 0 2px no-repeat; transition: background-size 0.3s; }
a.item:hover, a.item.is-active { background-size: calc(100% - 20px) 2px; }
/* 左半背景色、右半強調色，直接預覽目前配色 */
.swatch {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 1.5px solid var(--fg);
  background: linear-gradient(90deg, var(--bg) 50%, var(--accent) 50%);
  transition: transform 0.4s;
}
.item:hover .swatch { transform: rotate(180deg); }
</style>
