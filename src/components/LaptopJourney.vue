<script setup>
/**
 * 整個首頁 + 作品區：一台筆電釘在畫面上，捲動控制它的姿勢與螢幕內容。
 * 動畫編排在 composables/journey.js，這裡只負責版面與狀態。
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { projects } from '../data/projects'
import { useLocale } from '../composables/useLocale'
import { buildJourney, planJourney } from '../composables/journey'
import { gsap } from '../composables/motion'
import LaptopModel from './LaptopModel.vue'
import IntroText from './IntroText.vue'
import ProjectLinks from './ProjectLinks.vue'

const props = defineProps({ animated: Boolean }) // false：減少動態效果，只留靜態封面
const { t, locale } = useLocale()

const plan = planJourney(projects)
const root = ref()
const stage = ref()
const active = ref(-1) // 目前作品，-1 是封面
const reading = ref(false) // 螢幕放大中
const loaded = ref(-1) // 大圖與影片只先載到下一件；停在封面時都不載
let ctx

// 首頁截圖牆固定四欄，作品依序分配
const columns = [0, 1, 2, 3].map((c) => projects.filter((_, i) => i % 4 === c))

/**
 * 影片作品：滾動位置 = 播放位置。
 * 上一次 seek 還沒完成就先記下最新目標，完成後再跳，避免快速滾動時塞車卡住。
 */
const videos = []
const wanted = []
function seek(i, progress) {
  wanted[i] = progress
  const video = videos[i]
  if (!video || video.seeking || !video.duration) return
  const time = progress * (video.duration - 0.05)
  if (Math.abs(video.currentTime - time) > 0.01) video.currentTime = time
}

function track(time) {
  let index = -1
  plan.stops.forEach((s, i) => { if (time >= s.start - 50) index = i })
  const s = plan.stops[index]
  active.value = index
  projects.forEach((p, i) => {
    if (!p.video) return
    const { read, zoomOut } = plan.stops[i]
    seek(i, Math.min(1, Math.max(0, (time - read) / (zoomOut - read))))
  })
  reading.value = !!s && time > s.zoomIn + 20 && time < s.outro - 20
  if (time > 10) loaded.value = Math.max(loaded.value, index + 1)
}

onMounted(() => {
  if (!props.animated) return
  ctx = gsap.context(() => {
    const laptop = stage.value.querySelector('.laptop')
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      onUpdate: () => track(tl.time()),
      scrollTrigger: { trigger: root.value, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true,
        // 重算位置時時間軸會短暫回到起點，結束後用實際進度校正狀態
        onRefresh: (self) => track(self.progress * plan.total),
      },
    })
    buildJourney(tl, { laptop, stage: stage.value, plan, projects })

    // 進場：從頂端載入時，上蓋自己打開
    if (scrollY < innerHeight / 2) {
      gsap.fromTo(laptop, { '--lift': 0.04 }, { '--lift': 1, duration: 1.9, delay: 0.35, ease: 'power3.inOut' })
    }
  }, root.value)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <div ref="root" class="journey" :class="{ animated }" :style="animated && { height: `${plan.total + 100}svh` }">
    <!-- 錨點與導覽高亮用的隱形標記，位置和時間軸同一份資料 -->
    <div id="top" class="marker" data-nav="top" tabindex="-1" :style="{ top: 0, height: animated ? `${plan.about.start}svh` : '100%' }" />
    <template v-if="animated">
      <div id="about" class="marker" data-nav="about" tabindex="-1" :style="{ top: `${plan.about.start}svh`, height: `${plan.stops[0].start - plan.about.start}svh` }" />
      <div id="work" class="marker" data-nav="work" tabindex="-1" :style="{ top: `${plan.stops[0].start}svh`, bottom: 0 }" />
      <div v-for="(p, i) in projects" :id="p.id" :key="p.id" class="marker" tabindex="-1" :style="{ top: `${plan.stops[i].start}svh` }" />
    </template>

    <div ref="stage" class="stage">
      <h1 class="title" :aria-label="t.hero.title.join(' ')">
        <span v-for="(line, l) in t.hero.title" :key="l" class="line" :class="`line-${l}`" aria-hidden="true">
          <!-- key 綁語言：切換時重新播放逐字進場 -->
          <span :key="locale" class="mask">
            <span v-for="(char, c) in line" :key="c" class="char" :style="{ animationDelay: `${(l * 5 + c) * 40}ms` }">{{ char }}</span>
          </span>
        </span>
      </h1>

      <LaptopModel class="model">
        <div class="wall">
          <div v-for="(column, c) in columns" :key="c" :class="c % 2 ? 'col-odd' : 'col-even'">
            <!-- 重複三輪，較短的截圖移動時底部才不會露空 -->
            <template v-for="n in 3" :key="n">
              <img v-for="p in column" :key="p.id" :src="p.image" :width="p.size[0]" :height="p.size[1]" alt="">
            </template>
          </div>
        </div>
        <template v-if="animated">
          <!-- 滑鼠捷徑；鍵盤與報讀器使用旁邊的正式連結 -->
          <component
            :is="p.links.demo ? 'a' : 'div'"
            v-for="(p, i) in projects"
            :key="p.id"
            class="page"
            :class="`page-${i}`"
            :href="p.links.demo"
            :target="p.links.demo && '_blank'"
            :rel="p.links.demo && 'noopener'"
            :tabindex="p.links.demo && -1"
            :data-cursor="p.links.demo && 'view'"
            :style="p.video && { backgroundImage: `url(${p.image})` }"
          >
            <video
              v-if="p.video && loaded >= i"
              :ref="(el) => (videos[i] = el)"
              :src="p.video"
              muted
              playsinline
              preload="auto"
              disablepictureinpicture
              @loadeddata="seek(i, wanted[i] ?? 0)"
              @seeked="seek(i, wanted[i] ?? 0)"
            />
            <img
              v-else-if="loaded >= i"
              :src="p.image"
              :srcset="p.image2x && `${p.image} 960w, ${p.image2x} 2000w`"
              sizes="86vw"
              :width="p.size[0]"
              :height="p.size[1]"
              alt=""
              decoding="async"
            >
          </component>
        </template>
      </LaptopModel>
      <div class="hero-size" aria-hidden="true" />

      <div class="hero-foot page-x">
        <p class="max-w-[22ch] text-lg text-muted">{{ t.hero.intro }}</p>
        <a v-magnetic href="#work" class="cta">{{ t.hero.cta }}</a>
      </div>

      <template v-if="animated">
        <IntroText class="intro-pos page-x" />

        <h2 class="sr-only">{{ t.work.title }}</h2>
        <article v-for="(p, i) in projects" :key="p.id" class="info page-x" :class="`info-${i}`">
          <div class="info-main">
            <h3 class="font-display font-bold leading-tight info-name">{{ p.title[locale] }}</h3>
            <p class="mt-3 text-lg">{{ p.desc[locale] }}</p>
          </div>
          <div class="info-side">
            <ul class="flex flex-wrap gap-x-4 gap-y-1 text-muted">
              <li v-for="s in p.skills" :key="s">{{ s }}</li>
            </ul>
            <ProjectLinks v-if="p.links.demo" class="mt-4 lg:mt-6" :links="p.links" />
            <p v-else class="mt-4 lg:mt-6 text-sm text-muted">{{ t.work.recording }}</p>
          </div>
        </article>

        <!-- 放大看作品時，左右文字會收起來，底部留名稱與連結 -->
        <Transition name="bar">
          <div v-if="reading" class="bar">
            <strong>{{ projects[active].title[locale] }}</strong>
            <a v-if="projects[active].links.demo" :href="projects[active].links.demo" target="_blank" rel="noopener" class="inline-link">{{ t.links.demo }}</a>
          </div>
        </Transition>

        <nav class="dots" :class="{ on: active >= 0, reading }" :aria-label="t.work.title">
          <a
            v-for="(p, i) in projects"
            :key="p.id"
            :href="`#${p.id}`"
            :class="{ current: i === active }"
            :aria-current="i === active ? 'true' : undefined"
            :aria-label="p.title[locale]"
          />
        </nav>
      </template>
    </div>
  </div>
</template>

<style scoped>
.journey { position: relative; }
.marker { position: absolute; left: 0; width: 1px; outline: none; pointer-events: none; }
.stage { position: relative; height: 100svh; min-height: 480px; overflow: clip; }
.animated .stage { position: sticky; top: 0; }

/* ---------- 封面 ---------- */
.title {
  position: absolute;
  inset: calc(var(--header-h) + 3svh) 0 auto;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: clamp(3.75rem, 11.3vw, 17.5svh);
  line-height: 1.05;
  letter-spacing: -0.03em;
  text-align: center;
}
.line { display: block; }
/* 遮罩：字從行底升起。padding 留給 j、p 的下緣，避免被切掉 */
.mask { display: block; overflow: hidden; padding: 0 0.05em 0.22em; margin-bottom: -0.22em; white-space: nowrap; }
.char { display: inline-block; animation: rise 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) backwards; }
@keyframes rise { from { transform: translateY(125%) rotate(8deg); } }
.hero-foot { position: absolute; inset: auto 0 40px; display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; }
.cta {
  flex: none;
  display: inline-flex;
  align-items: center;
  min-height: 52px;
  padding: 0 28px;
  border-radius: 999px;
  background: var(--accent);
  color: var(--on-accent);
  font-weight: 600;
}

/* ---------- 筆電 ----------
   font-size 決定大小（1em = 1% 機身寬），這裡是「作品介紹」時的尺寸 */
/* 起始姿勢寫在 CSS，和 journey.js 的 POSES.hero 一致；多一層 .stage 是為了蓋過元件預設值 */
.stage .model { --open: 106; --ry: -24; --rx: -15; }
.model {
  position: absolute;
  left: 50%;
  top: calc(50% - 40em + 5svh); /* 窄螢幕往下讓，留空間給上方的作品介紹 */
  margin-left: -50em;
  font-size: min(0.76vw, 0.6svh);
  transform-origin: 50% 35.5em; /* 螢幕中心，和 journey.js 的 SCREEN.cy 一致 */
}
/* 只用來量尺寸：寬 = 封面筆電的機身寬，高 = 離底部的距離 */
.hero-size { position: absolute; visibility: hidden; pointer-events: none; width: calc(100 * min(0.74vw, 0.72svh)); height: 25svh; }

.model :deep(.screen) { background: var(--bg); }
.wall { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.4em; padding-inline: 1.4em; align-items: start; }
.wall > div { display: grid; gap: 1.4em; }
.wall img { width: 100%; height: auto; border-radius: 0.6em; }
.page { position: absolute; inset: 0; overflow: hidden; background: #fff; visibility: hidden; pointer-events: auto; --pan: 0; }
.page img { width: 100%; max-width: none; height: auto; transform: translateY(calc((60.8em - 100%) * var(--pan))); }

/* 影片比例與螢幕相同，cover 只是保險 */
.page { background-size: 100% auto; } /* 影片載入前先用截圖頂端墊著 */
.page video { width: 100%; height: 100%; object-fit: cover; object-position: top; }

/* ---------- 自介 ---------- */
/* 變色進度從 0 開始，寫在 CSS：淡入時就是淡色。用 gsap.set 設的變數會在 ScrollTrigger 重算時被還原 */
.animated .intro-pos { --p: 0; }
.intro-pos { position: absolute; inset: calc(var(--header-h) + 2svh) 0 auto; visibility: hidden; }

/* ---------- 作品資訊 ---------- */
.info { position: absolute; inset: calc(var(--header-h) + 2svh) 0 32px; display: flex; flex-direction: column; justify-content: space-between; visibility: hidden; pointer-events: none; }
.info a { pointer-events: auto; }
.info-name { font-size: clamp(2.5rem, 4.2vw, 4.5rem); }
.bar { position: absolute; left: 50%; bottom: 16px; translate: -50% 0; min-height: 48px; padding: 0 24px; display: flex; align-items: center; gap: 24px; white-space: nowrap; border-radius: 999px; background: var(--bg); border: 1px solid var(--line); }
.bar-enter-active, .bar-leave-active { transition: opacity 0.25s, transform 0.25s; }
.bar-enter-from, .bar-leave-to { opacity: 0; transform: translateY(12px); }

.dots { position: absolute; right: 0; top: 50%; transform: translateY(-50%); display: grid; opacity: 0; visibility: hidden; transition: opacity 0.3s, visibility 0.3s; }
.dots.on { opacity: 1; visibility: visible; }
.dots a { width: 28px; height: 32px; display: grid; place-items: center; }
.dots a::before { content: ''; width: 8px; height: 8px; border-radius: 4px; background: var(--muted); opacity: 0.55; transition: height 0.3s, background-color 0.3s, opacity 0.3s; }
.dots a:hover::before { opacity: 1; }
.dots a.current::before { height: 24px; background: var(--accent); opacity: 1; }

/* 手機放大時螢幕貼齊兩側，圓點先收起來 */
@media (max-width: 767px) { .dots.reading { opacity: 0; visibility: hidden; } }
@media (min-width: 768px) {
  .title { display: flex; justify-content: center; gap: 0.22em; }
  .dots a { width: 44px; }
}
/* 夠寬才放得下左右兩側的文字 */
@media (min-width: 1100px) {
  .model { top: calc(50% - 40em); font-size: min(0.43vw, 0.72svh); }
  .hero-size { width: calc(100 * min(0.52vw, 0.73svh)); height: 5svh; }
  .intro-pos { inset: var(--header-h) auto 0 0; width: 52vw; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; }
  .info { inset: var(--header-h) 0 0; flex-direction: row; align-items: center; }
  .info-main, .info-side { width: 21vw; }
}
/* 減少動態效果：沒有時間軸，直接用封面的位置與大小 */
.journey:not(.animated) .model { top: auto; bottom: 25svh; font-size: min(0.74vw, 0.72svh); }
@media (min-width: 1100px) {
  .journey:not(.animated) .model { bottom: 5svh; font-size: min(0.52vw, 0.73svh); }
}
</style>
