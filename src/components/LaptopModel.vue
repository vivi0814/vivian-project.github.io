<script setup>
/**
 * 純 CSS 3D 筆電。尺寸單位是 em，1em = 機身寬度的 1%，由外層的 font-size 決定大小。
 * 姿勢全部由 CSS 變數控制（GSAP 直接動這些變數）：
 *   --open 上蓋角度：0 闔上，約 108 為正常使用角度
 *   --ry   水平旋轉（像放在轉盤上）  --rx 視角俯仰，負值是從上往下看
 *   --lift 進場用的倍率，乘在 --open 上，和滾動控制的 --open 互不干擾
 *   --follow 跟隨滑鼠的程度 0~1
 * 螢幕內容由預設 slot 放入。
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap, FINE_POINTER } from '../composables/motion'

// 鍵盤：每列的鍵寬，總和都是 14.5
const rows = [
  Array(14).fill(14.5 / 14),
  [...Array(13).fill(1), 1.5],
  [1.5, ...Array(13).fill(1)],
  [1.75, ...Array(11).fill(1), 1.75],
  [2.25, ...Array(10).fill(1), 2.25],
  [1, 1, 1, 1.25, 5, 1.25, 1, 1, 1, 1],
]
const keys = rows.flatMap((row, y) => {
  let x = 0
  return row.map((w) => {
    const key = { x: x + 0.05, y: y + 0.05, w: w - 0.1 }
    x += w
    return key
  })
})

// 滑鼠互動：整台筆電微微轉向游標，用獨立的 --mx / --my，不會和滾動搶同一個變數
const root = ref()
const mm = gsap.matchMedia()
onMounted(() => {
  mm.add(FINE_POINTER, () => {
    const el = root.value
    const pos = { x: 0, y: 0 }
    const onUpdate = () => {
      el.style.setProperty('--mx', pos.x.toFixed(2))
      el.style.setProperty('--my', pos.y.toFixed(2))
    }
    const x = gsap.quickTo(pos, 'x', { duration: 0.9, ease: 'power3', onUpdate })
    const y = gsap.quickTo(pos, 'y', { duration: 0.9, ease: 'power3', onUpdate })
    let inView = false
    const io = new IntersectionObserver(([e]) => (inView = e.isIntersecting))
    io.observe(el)
    const move = (e) => {
      if (!inView) return
      x((e.clientX / innerWidth - 0.5) * 16)
      y((e.clientY / innerHeight - 0.5) * -8)
    }
    addEventListener('pointermove', move, { passive: true })
    return () => {
      io.disconnect()
      removeEventListener('pointermove', move)
    }
  })
})
onBeforeUnmount(() => mm.revert())
</script>

<template>
  <div ref="root" class="laptop" aria-hidden="true">
    <div class="pivot">
      <div class="rig">
        <div class="shadow" />

        <div class="base">
          <i v-for="n in 6" :key="n" class="slab" :style="{ transform: `translateZ(${-0.35 * n}em)` }" />
          <div class="slab deck">
            <svg class="keyboard" viewBox="-0.15 -0.15 14.8 6.3">
              <rect x="-0.15" y="-0.15" width="14.8" height="6.3" rx="0.25" fill="#23242680" />
              <rect v-for="(k, i) in keys" :key="i" :x="k.x" :y="k.y" :width="k.w" height="0.9" rx="0.14" fill="#1d1e20" />
            </svg>
            <div class="trackpad" />
          </div>
          <b class="side front"><i class="notch" /></b><b class="side back" /><b class="side left" /><b class="side right" />
        </div>

        <div class="lid">
          <div class="slab outer"><span>V</span></div>
          <i v-for="n in 3" :key="n" class="slab" :style="{ transform: `translateZ(${-0.3 * n}em)` }" />
          <div class="slab bezel">
            <div class="screen">
              <slot />
              <div class="glare" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.laptop {
  --open: 108;
  --ry: 0;
  --rx: -14;
  --lift: 1;
  --follow: 1;
  --mx: 0;
  --my: 0;
  position: relative;
  width: 100em;
  height: 84em;
  perspective: 260em;
  perspective-origin: 50% 40%;
  pointer-events: none;
}
.pivot, .rig, .base, .lid { transform-style: preserve-3d; }
.pivot { position: absolute; left: 50%; top: 70em; }
.rig { transform: rotateX(calc((var(--rx) + var(--my) * var(--follow)) * 1deg)) rotateY(calc((var(--ry) + var(--mx) * var(--follow)) * 1deg)); }

/* 圓角板：多片疊出厚度，轉到側面時圓角才不會破 */
.slab { position: absolute; inset: 0; border-radius: 3.2em; background: #a5a8ad; }

/* 機身：躺平的板子，上緣是轉軸 */
.base { position: absolute; width: 100em; height: 68em; left: -50em; top: -34em; transform: rotateX(90deg); }
.deck { background: linear-gradient(160deg, #dfe1e4, #c3c6ca 60%, #b4b7bc); }
.keyboard { position: absolute; left: 9em; top: 6em; width: 82em; max-width: none; }
.trackpad { position: absolute; left: 30em; bottom: 2.5em; width: 40em; height: 22em; border-radius: 1.4em; background: #c9ccd0; box-shadow: inset 0 0 0 0.2em #a9adb2; }

/* 直線段的側板 */
.side { position: absolute; background: #b3b6bb; }
.front, .back { left: 3.2em; right: 3.2em; height: 2.1em; }
.front { bottom: -2.1em; transform-origin: 50% 0; transform: rotateX(-90deg); }
.back { top: 0; transform-origin: 50% 0; transform: rotateX(-90deg); background: #7d8085; }
.left, .right { top: 3.2em; bottom: 3.2em; width: 2.1em; background: #9a9da2; }
.left { left: 0; transform-origin: 0 50%; transform: rotateY(90deg); }
.right { left: 100em; transform-origin: 0 50%; transform: rotateY(90deg); }
.notch { position: absolute; left: 50%; top: 0; width: 14em; height: 0.8em; margin-left: -7em; border-radius: 0 0 0.8em 0.8em; background: #85888d; }

/* 上蓋：以下緣為轉軸，-90deg 時蓋在鍵盤上 */
.lid {
  position: absolute;
  width: 100em;
  height: 66em;
  left: -50em;
  top: -66em;
  transform-origin: 50% 100%;
  transform: translateY(-0.9em) translateZ(-33.8em) rotateX(calc((var(--open) * var(--lift) - 90) * 1deg));
}
.outer { transform: translateZ(-1.2em) rotateY(180deg); background: linear-gradient(200deg, #e4e6e9, #bfc2c7 70%); display: grid; place-items: center; }
/* 闔上時外殼是上下顛倒的，和真的筆電一樣：打開後從背面看才是正的 */
.outer span { font-family: var(--font-display); font-weight: 700; font-size: 16em; line-height: 1; color: #8c9095; }
.bezel { background: #111214; box-shadow: inset 0 0 0 0.35em #8f9297; backface-visibility: hidden; }
.screen { position: absolute; inset: 2.2em 2.2em 3em; border-radius: 1.4em; overflow: hidden; background: #1c1a19; }
.glare { pointer-events: none; position: absolute; inset: 0; background: linear-gradient(115deg, #ffffff1f, transparent 38%); }

/* 用 blur 而不是放射漸層：3D 旋轉時漸層圖層的邊緣會出現一圈細線 */
.shadow {
  position: absolute; width: 98em; height: 66em; left: -49em; top: -33em;
  transform: translateY(2.6em) rotateX(90deg);
  border-radius: 8em;
  background: #00000059;
  filter: blur(5em);
}
</style>
