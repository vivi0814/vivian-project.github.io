import pepsico from '../assets/projects/pepsico.webp'
import pepsicoVideo from '../assets/projects/pepsico.mp4'
import daifuku from '../assets/projects/daifuku.webp'
import daifukuVideo from '../assets/projects/daifuku.mp4'
import mos from '../assets/projects/mos-redesign.webp'
import mos2x from '../assets/projects/mos-redesign@2x.webp'
import waves from '../assets/projects/waves.webp'
import waves2x from '../assets/projects/waves@2x.webp'
import vegan from '../assets/projects/vegan.webp'
import vegan2x from '../assets/projects/vegan@2x.webp'
import jetspeed from '../assets/projects/jetspeed.webp'
import jetspeed2x from '../assets/projects/jetspeed@2x.webp'

/**
 * 新增作品：放兩張整頁截圖（寬 960 的 name.webp、寬 2000 的 name@2x.webp），再加一筆資料。
 * size 是 960 版的寬高，滾動長度會依此自動計算。
 * 不能公開連結的作品改放 video（從上捲到下的錄影），捲動時會跟著播放，links 留空即可。
 * next 是「換到下一件」的轉場：spin 轉一圈、close 蓋上再打開、train 駛離再進站。
 * links 的 key 對應 i18n.js 的 links 文案，demo 也是點擊螢幕的目標。
 */
export const projects = [
  {
    id: 'pepsico',
    next: 'close',
    image: pepsico,
    video: pepsicoVideo,
    size: [960, 3209],
    title: { en: 'PepsiCo Taiwan', zh: '台灣百事' },
    desc: {
      en: 'A recruitment campaign site for a supply chain trainee program. I built the front end and animations.',
      zh: '供應鏈儲備幹部計畫的招募活動網站，負責前端切版與動畫',
    },
    skills: ['Vue.js', 'UnoCSS', 'AOS', 'RWD'],
    links: {},
  },
  {
    id: 'daifuku',
    next: 'train',
    image: daifuku,
    video: daifukuVideo,
    size: [960, 3096],
    title: { en: 'Daifuku Taiwan', zh: '台灣大福' },
    desc: {
      en: 'A recruitment campaign site for a smart logistics equipment company. I built the front end and animations.',
      zh: '智慧物流設備公司的招募活動網站，負責前端切版與動畫',
    },
    skills: ['Vue.js', 'UnoCSS', 'AOS', 'RWD'],
    links: {},
  },
  {
    id: 'mos-redesign',
    next: 'spin',
    image: mos,
    image2x: mos2x,
    size: [960, 1888],
    title: { en: 'MOS Redesign', zh: 'MOS Redesign' },
    desc: { en: 'A redesign of the MOS Burger website.', zh: 'MOS 官網改版' },
    skills: ['Vue.js', 'Vite', 'SCSS', 'RWD'],
    links: { demo: 'https://mos-redesign.netlify.app/', github: 'https://github.com/vivi0814/mos-redesign' },
  },
  {
    id: 'waves',
    next: 'close',
    image: waves,
    image2x: waves2x,
    size: [960, 2923],
    title: { en: 'Waves', zh: 'Waves' },
    desc: { en: 'A website for a guesthouse on Green Island, Taiwan.', zh: '綠島民宿網站' },
    skills: ['Vue.js', 'Vite', 'JavaScript', 'Axios', 'MySQL', 'Bootstrap', 'SCSS', 'RWD'],
    links: { demo: 'https://vivi-waves.netlify.app/', github: 'https://github.com/vivi0814/waves' },
  },
  {
    id: 'vegan',
    next: 'train',
    image: vegan,
    image2x: vegan2x,
    size: [960, 2907],
    title: { en: 'Vegan', zh: '素拾 Vegan' },
    desc: { en: 'An online store for vegetarian food.', zh: '素食商品販售平台' },
    skills: ['HTML5', 'CSS3', 'JavaScript', 'RWD'],
    links: { demo: 'https://vivi0814.github.io/git/index.html', github: 'https://github.com/vivi0814/git' },
  },
  {
    id: 'jetspeed',
    image: jetspeed,
    image2x: jetspeed2x,
    size: [960, 2447],
    title: { en: 'Jet Speed', zh: 'Jet Speed' },
    desc: {
      en: 'A travel site for sightseeing trains in Japan, with an admin dashboard behind it.',
      zh: '日本觀光列車旅遊網站，包含前台與後台',
    },
    skills: ['Vue.js', 'JavaScript', 'iView', 'Fetch API', 'PHP', 'MySQL', 'RWD'],
    links: {
      demo: 'https://tibamef2e.com/cgd103/g4/front/',
      github: 'https://github.com/vivi0814/cgd103-g4',
      adminDemo: 'https://tibamef2e.com/cgd103/g4/back/',
      adminGithub: 'https://github.com/vivi0814/cgd-103-g4-backend',
    },
  },
]
