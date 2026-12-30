<script setup lang="ts">
// The approved pages, as static markup plus the small behaviour they ship with.
import { useData, withBase } from 'vitepress'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import home from './approved/home.html?raw'
import how from './approved/how.html?raw'
import proof from './approved/proof.html?raw'
import { howLoop } from './howLoop'
import './approved/home.css'
import './approved/how.css'

const props = defineProps<{ name: 'home' | 'how' | 'proof' }>()
const { isDark } = useData()
const html = computed(() =>
  ({ home, how, proof })[props.name].replaceAll('__BASE__', withBase('/')),
)
const scope = props.name === 'how' ? 'ap ap-how' : 'ap ap-home'
const root = ref<HTMLElement>()
let cleanups: Array<() => void> = []

function tabs(el: HTMLElement) {
  const all = [...el.querySelectorAll<HTMLElement>('[role=tab]')]
  const go = (i: number) =>
    all.forEach((t, j) => {
      t.setAttribute('aria-selected', String(i === j))
      t.tabIndex = i === j ? 0 : -1
      el.querySelector<HTMLElement>('#d' + j)!.hidden = i !== j
    })
  all.forEach((t, i) => {
    t.onclick = () => go(i)
    t.onkeydown = (e) => {
      const k = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key]
      if (!k) return
      e.preventDefault()
      const n = (i + k + all.length) % all.length
      go(n)
      all[n].focus()
    }
  })
}

function copy(el: HTMLElement) {
  const button = el.querySelector<HTMLButtonElement>('.act button')
  const code = el.querySelector('.act code')
  if (!button || !code) return
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent ?? '')
      button.textContent = 'Copied'
    } catch {
      button.textContent = 'Select the text'
    }
    setTimeout(() => (button.textContent = 'Copy'), 2000)
  }
}

// The box film of the home page. Without script or with reduced motion, the still stays.
function film(el: HTMLElement) {
  const box = el.querySelector<HTMLElement>('.stage')
  const rm = matchMedia('(prefers-reduced-motion:reduce)')
  if (!box || rm.matches) return
  const t = isDark.value ? 'dark' : 'light'
  const file = (ext: string) => withBase(`/design/box-${t}${ext}`)
  const v = document.createElement('video')
  v.className = 'film'
  v.muted = v.loop = v.playsInline = true
  v.setAttribute('aria-hidden', 'true')
  v.poster = file('-poster.webp')
  const b = document.createElement('button')
  b.className = 'pause'
  b.textContent = 'Pause'
  b.hidden = true
  let held = false
  let gone = false
  let url = ''
  let observer: IntersectionObserver | undefined
  box.insertBefore(v, box.querySelector('i,.two'))
  box.append(b)
  const main = el.querySelector('main')!
  const leads = [...el.querySelectorAll('.stage i')]
  const figs = [...el.querySelectorAll('.fig')]
  const done = el.querySelector('.stage .sb')
  // Seconds of the loop when an object is not in place: its line, or label, hides meanwhile.
  const away = [[0.7, 5.6], null, [0.3, 2.4], [0.3, 4.8]]
  const at = [[0.3, 1.2], [1.2, 2.2], [2.2, 4.2], [4.2, 5.3]]
  const mark = () => {
    const c = v.currentTime
    figs.forEach((f, i) => {
      const on = c >= at[i][0] && c < at[i][1]
      f.classList.toggle('on', on)
      leads[i]?.classList.toggle('on', on)
      const gap = away[i]
      leads[i]?.classList.toggle('wait', !!gap && c > gap[0] && c < gap[1])
    })
    done?.classList.toggle('wait', c > 0.3 && c < 2.4)
  }
  const sync = () => {
    if (v.paused || gone) return
    mark()
    requestAnimationFrame(sync)
  }
  v.onseeked = mark
  v.onplaying = () => {
    v.classList.add('on')
    setTimeout(() => !gone && box.classList.add('still-off'), 260)
    main.classList.add('run')
    b.hidden = false
    sync()
  }
  b.onclick = () => {
    held = !held
    b.textContent = held ? 'Play' : 'Pause'
    if (held) v.pause()
    else v.play()
  }
  const look = () => {
    observer = new IntersectionObserver(([e]) => {
      if (held) return
      if (e.isIntersecting) v.play().catch(() => {})
      else v.pause()
    }, { threshold: 0.2 })
    observer.observe(box)
  }
  const ext = v.canPlayType('video/webm; codecs=av01.0.08M.08') === 'probably' ? '.webm' : '.mp4'
  fetch(file(ext))
    .then((r) => (r.ok ? r.blob() : Promise.reject()))
    .then((f) => {
      if (gone) return
      v.onerror = () => {
        v.onerror = null
        v.src = file('.mp4')
        v.play().catch(() => {})
      }
      url = URL.createObjectURL(f)
      v.src = url
      look()
    })
    .catch(() => {})
  const stop = () => {
    if (!rm.matches) return
    drop()
  }
  const drop = () => {
    gone = true
    observer?.disconnect()
    rm.removeEventListener('change', stop)
    v.onerror = null
    v.pause()
    v.remove()
    b.remove()
    if (url) URL.revokeObjectURL(url)
    box.classList.remove('still-off')
    main.classList.remove('run')
    figs.forEach((f) => f.classList.remove('on'))
    leads.forEach((l) => l.classList.remove('on', 'wait'))
    done?.classList.remove('wait')
  }
  rm.addEventListener('change', stop)
  cleanups.push(drop)
}

function start() {
  const el = root.value!
  if (props.name === 'how') return void cleanups.push(howLoop(el, isDark.value))
  tabs(el)
  copy(el)
  if (props.name === 'home') film(el)
}
function stopAll() {
  cleanups.forEach((f) => f())
  cleanups = []
}

onMounted(start)
onBeforeUnmount(stopAll)
watch(isDark, () => {
  stopAll()
  start()
}, { flush: 'post' })
</script>

<template>
  <div ref="root" :class="scope" v-html="html"></div>
</template>
