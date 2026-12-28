import { gsap } from './motion'

/**
 * 筆電旅程的時間軸。
 * 單位是 svh：時間軸的 1 秒 = 滾動 1svh，所以調數字就等於調「要滑多遠」。
 */
const T = {
  hero: 90, // 封面 → 自介
  about: 150, // 自介文字逐字變色
  toWork: 80, // 自介 → 第一件作品
  intro: 40, // 左右文字停留
  zoom: 60, // 放大／縮小
  outro: 30, // 看完後文字再停留
  swap: 110, // 轉場
  end: 70, // 最後闔上筆電
  readPerScreen: 36, // 作品頁面每一個螢幕高要滑多遠
}

// 螢幕可視區 95.6 x 60.8em；轉正後在畫面上的投影大小與中心（透視後）
const VIEW_RATIO = 60.8 / 95.6
const SCREEN = { w: 84.6, cy: 35.5 }
const LID_H = 59 // 含黑邊的上蓋高度

/** 算出每件作品各階段的起點，供時間軸與錨點共用 */
export function planJourney(projects) {
  const about = { start: T.hero, end: T.hero + T.about }
  let t = about.end + T.toWork
  const stops = projects.map((p, i) => {
    const screens = p.size[1] / p.size[0] / VIEW_RATIO - 1
    const start = t
    const zoomIn = start + T.intro
    const read = zoomIn + T.zoom
    const zoomOut = read + Math.round(screens * T.readPerScreen)
    const outro = zoomOut + T.zoom
    const end = outro + T.outro
    t = end + (i < projects.length - 1 ? T.swap : T.end)
    return { start, zoomIn, read, zoomOut, outro, end }
  })
  return { about, stops, total: t }
}

export function buildJourney(tl, { laptop, stage, plan, projects }) {
  const em = () => parseFloat(getComputedStyle(laptop).fontSize)
  const center = () => laptop.offsetTop + SCREEN.cy * em()
  const HEADER = 64
  const BAR = 76 // 放大時底部資訊列的空間

  // ---- 姿勢 ----
  const POSES = {
    hero: {
      '--open': 106, '--ry': -24, '--rx': -15, '--follow': 1, x: 0,
      // 封面的筆電比較大、位置比較低，大小由 .stage 上的 CSS 變數決定
      scale: () => heroEm() / em(),
      y: () => stage.offsetHeight - heroBottom() - (84 - SCREEN.cy) * heroEm() - center(),
    },
    zoomed: {
      '--open': 90, '--ry': 0, '--rx': 0, '--follow': 0, x: 0,
      scale: () => zoomEm() / em(),
      y: () => HEADER + (stage.offsetHeight - HEADER - BAR) / 2 - center(),
    },
  }
  // 自介：寬螢幕讓到右邊，窄螢幕讓到下方
  const wide = () => stage.offsetWidth >= 1100
  // 窄螢幕：上蓋頂端（約在螢幕中心上方 31em）至少低於文字 28px，文案變長也不會相疊
  const belowText = () => {
    const text = stage.querySelector('.intro')
    return text.offsetTop + text.offsetHeight + 28 - (center() - 31 * 0.8 * em())
  }
  POSES.about = {
    '--open': 106, '--ry': -30, '--rx': -12, '--follow': 1,
    x: () => (wide() ? stage.offsetWidth * 0.235 : 0),
    y: () => (wide() ? 0 : Math.max(stage.offsetHeight * 0.27, belowText())),
    scale: () => (wide() ? 0.95 : 0.8),
  }
  const heroProbe = stage.querySelector('.hero-size') // 讓瀏覽器幫忙把 min()/svh 換算成 px
  const heroEm = () => heroProbe.offsetWidth / 100
  const heroBottom = () => heroProbe.offsetHeight
  const zoomEm = () => Math.min(
    (stage.offsetWidth * (stage.offsetWidth < 768 ? 0.96 : 0.86)) / SCREEN.w,
    (stage.offsetHeight - HEADER - BAR - 24) / LID_H,
  )
  // 作品介紹時的姿勢，左右交替斜放
  const info = (i, turn = 0) => ({ '--open': 106, '--ry': (i % 2 ? 11 : -11) + turn, '--rx': -13, '--follow': 1, x: 0, y: 0, scale: 1 })

  /**
   * 一律寫明起點與終點：來回滾動、中途縮放視窗或直接跳到中間，姿勢都只由時間決定，不會累積誤差。
   * 只動有變化的屬性。
   */
  const move = (from, to, at, duration, ease = 'power1.inOut') => {
    const keys = Object.keys(to).filter((k) => typeof to[k] === 'function' || from[k] !== to[k])
    const pick = (o) => Object.fromEntries(keys.map((k) => [k, o[k]]))
    tl.fromTo(laptop, pick(from), { ...pick(to), duration, ease, immediateRender: false }, at)
  }
  const fade = (el, a, b, at, duration, y = 0) =>
    tl.fromTo(el, { autoAlpha: a, y: a ? 0 : y }, { autoAlpha: b, y: b ? 0 : y, duration, immediateRender: false }, at)
  const show = (a, b, at) => {
    tl.set(a, { autoAlpha: 0 }, at)
    tl.set(b, { autoAlpha: 1 }, at)
  }
  const $ = (selector) => stage.querySelector(selector)

  const SWAPS = { spin, close, train }

  // ---- 初始狀態 ----
  const { about, stops, total } = plan
  gsap.set(laptop, { ...POSES.hero })
  gsap.set(stage.querySelectorAll('.info, .page'), { autoAlpha: 0 })

  // ---- 封面 → 自介 ----
  tl.fromTo($('.line-0'), { xPercent: 0, autoAlpha: 1 }, { xPercent: -60, autoAlpha: 0, duration: 55 }, 0)
  tl.fromTo($('.line-1'), { xPercent: 0, autoAlpha: 1 }, { xPercent: 60, autoAlpha: 0, duration: 55 }, 0)
  fade($('.hero-foot'), 1, 0, 0, 25, 30)
  tl.fromTo(stage.querySelectorAll('.col-odd'), { yPercent: 0 }, { yPercent: -40, duration: about.end }, 0)
  tl.fromTo(stage.querySelectorAll('.col-even'), { yPercent: -40 }, { yPercent: 0, duration: about.end }, 0)
  move(POSES.hero, POSES.about, 0, T.hero)
  const intro = $('.intro')
  gsap.set(intro, { autoAlpha: 0 })
  fade(intro, 0, 1, about.start - 25, 25, 40)
  tl.fromTo(intro, { '--p': 0 }, { '--p': 1, duration: T.about - 20, immediateRender: false }, about.start)

  // ---- 自介 → 第一件作品 ----
  fade(intro, 1, 0, about.end, 25, -40)
  move(POSES.about, info(0), about.end + 5, T.toWork - 15)
  tl.fromTo($('.page-0'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 25, immediateRender: false }, about.end + 20)

  // ---- 每件作品 ----
  stops.forEach((s, i) => {
    const text = $(`.info-${i}`)
    const page = $(`.page-${i}`)
    fade(text, 0, 1, s.start - 18, 18, 24)
    fade(text, 1, 0, s.zoomIn, 18)
    move(info(i), POSES.zoomed, s.zoomIn, T.zoom)
    // 影片作品的播放進度由 LaptopJourney 的 seek 處理
    if (!projects[i].video) {
      tl.fromTo(page, { '--pan': 0 }, { '--pan': 1, duration: s.zoomOut - s.read, immediateRender: false }, s.read)
    }
    move(POSES.zoomed, info(i), s.zoomOut, T.zoom)
    fade(text, 0, 1, s.outro - 18, 18)
    fade(text, 1, 0, s.end, 16, -24)

    const next = $(`.page-${i + 1}`)
    if (next) SWAPS[projects[i].next ?? 'spin']({ at: s.end + 6, dur: T.swap - 16, i, page, next })
  })

  // ---- 看完全部：闔上筆電 ----
  const last = stops.length - 1
  move(info(last), { ...info(last), '--open': 0, '--ry': 0, '--rx': -30 }, stops[last].end + 5, T.end - 15)
  tl.set({}, {}, total)

  // ---- 轉場 ----
  function spin({ at, dur, i, page, next }) {
    const a = info(i)
    const b = info(i + 1, 360)
    const half = { ...a, '--open': 62, '--rx': -22 }
    const { '--ry': ryA, ...lidA } = a
    const { '--ry': ryB, ...lidB } = b
    const { '--ry': _, ...lidHalf } = half
    move({ '--ry': ryA }, { '--ry': ryB }, at, dur)
    move(lidA, lidHalf, at, dur * 0.4)
    move(lidHalf, lidB, at + dur * 0.6, dur * 0.4)
    show(page, next, at + dur * 0.5) // 正好背對觀眾
  }
  function close({ at, dur, i, page, next }) {
    const shut = { ...info(i), '--open': 0, '--ry': 0, '--rx': -32 }
    move(info(i), shut, at, dur * 0.45, 'power1.in')
    show(page, next, at + dur * 0.5)
    move(shut, info(i + 1), at + dur * 0.55, dur * 0.45, 'power1.out')
  }
  function train({ at, dur, i, page, next }) {
    const out = () => (stage.offsetWidth / 2 + 75 * em())
    // 出站往左加速離開，進站從右邊減速停妥
    move({ x: 0, '--ry': info(i)['--ry'] }, { x: () => -out(), '--ry': 24 }, at, dur * 0.47, 'power2.in')
    show(page, next, at + dur * 0.5)
    move({ x: out, '--ry': 24 }, { x: () => 0, '--ry': info(i + 1)['--ry'] }, at + dur * 0.53, dur * 0.47, 'power2.out')
  }
}
