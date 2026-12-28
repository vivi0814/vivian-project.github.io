<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useLocale } from '../composables/useLocale'
import { gsap, FINE_POINTER } from '../composables/motion'

const { t } = useLocale()
const el = ref()
const mode = ref('') // '' | 'link' | 'view'
const visible = ref(false)
const mm = gsap.matchMedia()

onMounted(() => {
  mm.add(FINE_POINTER, () => {
    const x = gsap.quickTo(el.value, 'x', { duration: 0.35, ease: 'power3' })
    const y = gsap.quickTo(el.value, 'y', { duration: 0.35, ease: 'power3' })
    let last = null

    const update = (target) => {
      mode.value = target?.closest?.('[data-cursor="view"]') ? 'view' : target?.closest?.('a, button') ? 'link' : ''
    }
    const move = (e) => {
      last = e
      if (!visible.value) {
        gsap.set(el.value, { x: e.clientX, y: e.clientY })
        visible.value = true
      }
      x(e.clientX)
      y(e.clientY)
      update(e.target)
    }
    // 滾動時滑鼠沒動，但底下的元素變了，要重新判斷
    const scroll = () => last && update(document.elementFromPoint(last.clientX, last.clientY))
    const leave = () => (visible.value = false)

    addEventListener('pointermove', move, { passive: true })
    addEventListener('scroll', scroll, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      removeEventListener('pointermove', move)
      removeEventListener('scroll', scroll)
      document.documentElement.removeEventListener('pointerleave', leave)
      visible.value = false
    }
  })
})
onBeforeUnmount(() => mm.revert())
</script>

<template>
  <div ref="el" class="cursor" :class="[mode, { visible }]" aria-hidden="true">
    <div class="ring"><span>{{ t.work.view }}</span></div>
  </div>
</template>

<style scoped>
/* 系統游標保留，圓環只是跟隨，避免動畫延遲影響點擊準度 */
.cursor { position: fixed; top: 0; left: 0; z-index: 70; pointer-events: none; opacity: 0; transition: opacity 0.2s; }
.cursor.visible { opacity: 1; }
.ring {
  position: absolute;
  width: 96px;
  height: 96px;
  margin: -48px 0 0 -48px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: 4px solid var(--accent);
  color: var(--on-accent);
  font-weight: 600;
  transform: scale(0.3);
  transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), background-color 0.25s;
}
.ring span { opacity: 0; transition: opacity 0.2s; }
.link .ring { transform: scale(0.55); }
.view .ring { transform: scale(1); background: var(--accent); }
.view .ring span { opacity: 1; }
</style>
<style>
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  [data-cursor='view'] { cursor: none; }
}
</style>
