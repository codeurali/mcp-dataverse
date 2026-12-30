// How it works: the call / reads / decides chain in step with its film. Ported from design34/round9.
// An example without a final film plays the same chain on the same clock over the approved still.
import { withBase } from 'vitepress'
import data from './approved/how.json'

const T = data.timeline as unknown as {
  start: number; step: number; end: number; answer: number; reads: number; decides: number
  open: number[]; close: number[]; fly: number[]; leave: number[]
}
const FILMS = data.films as unknown as Record<string, { closed: number[]; open: number[] }[]>

const clamp = (x: number) => Math.max(0, Math.min(1, x))
const ease = (x: number) => ((x = clamp(x)), x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2)
const ramp = (u: number, r: number[]) => ease((u - r[0]) / (r[1] - r[0]))

export function howLoop(el: HTMLElement, dark: boolean): () => void {
  const $ = <E extends Element = HTMLElement>(s: string) => el.querySelector(s) as unknown as E
  const $$ = (s: string) => [...el.querySelectorAll<HTMLElement>(s)]
  const loop = $('.loop'), mid = $('.mid'), back = $('.back'), ctl = $('.ctl')
  const video = $<HTMLVideoElement>('.stage video')
  const pause = $<HTMLButtonElement>('#pause'), replay = $<HTMLButtonElement>('#replay')
  const still = $<HTMLImageElement>(dark ? '.still.dk' : '.still.li')
  const badges = $$('.badge'), tabs = $$('[role=tab]'), panels = $$('.panels>.agent')
  const theme = dark ? 'dark' : 'light'
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const narrow = matchMedia('(max-width:1099px)')

  let ex = 0, raf = 0, gen = 0, t = 0, since = 0, pending = -1
  let running = false, chosen = false, gone = false, url = ''
  let film: { closed: number[]; open: number[] }[] | undefined
  const name = () => `ex${ex + 1}-${theme}`
  const file = (suffix: string) => withBase(`/design/how/${name()}${suffix}`)

  // the whole state is a function of the time, so switching example leaves nothing behind
  function draw(time: number) {
    const panel = panels[ex]
    let flying = 0
    panel.querySelectorAll('li').forEach((li, i) => {
      const u = time - T.start - i * T.step
      const current = u >= 0 && u < T.step && time < T.answer
      li.classList.toggle('now', current)
      li.querySelectorAll<HTMLElement>('[data-k]').forEach((e) =>
        e.classList.toggle('on', u >= ({ call: 0, reads: T.reads, then: T.decides } as Record<string, number>)[e.dataset.k!]))
      const b = badges[i], c = film?.[i]
      if (c) {
        const shift = ramp(u, T.open) * (1 - ramp(u, T.close))
        b.classList.toggle('on', u >= T.open[1])
        b.classList.toggle('cur', current)
        b.style.left = c.closed[0] + (c.open[0] - c.closed[0]) * shift + '%'
        b.style.top = c.closed[1] + (c.open[1] - c.closed[1]) * shift + '%'
      }
      if (u >= T.fly[1] && u < T.leave[0]) flying = i + 1
    })
    panel.querySelector('.end [data-k]')!.classList.toggle('on', time >= T.answer)
    back.style.visibility = film && flying ? 'visible' : 'hidden'
    if (flying) back.querySelector('em')!.textContent = String(flying)
  }

  const label = () => (pause.textContent = running ? 'Pause' : 'Play')
  function halt() {
    running = false
    cancelAnimationFrame(raf)
  }
  function end() {
    halt()
    t = T.end
    draw(t)
    label()
  }
  function tick(now: number) {
    if (!running) return
    if (film) t = video.ended ? T.end : video.currentTime
    else {
      t = Math.min(T.end, t + (now - since) / 1000)
      since = now
    }
    draw(t)
    if (t >= T.end) return end()
    raf = requestAnimationFrame(tick)
  }
  function run() {
    running = true
    since = performance.now()
    label()
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(tick)
  }
  function drop() {
    video.onerror = video.onplaying = video.onended = null
    video.pause()
    video.classList.remove('live')
    video.removeAttribute('src')
    video.load()
    if (url) URL.revokeObjectURL(url)
    url = ''
  }
  // the film is fetched whole, so that Replay can seek whatever the server
  function load(ext: string, mine: number, then: () => void) {
    fetch(file(ext))
      .then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then((blob) => {
        if (mine !== gen || gone) return
        video.onerror = () => (ext === '.webm' ? load('.mp4', mine, then) : noFilm(then))
        url = URL.createObjectURL(blob)
        video.src = url
        then()
      })
      .catch(() => mine === gen && !gone && noFilm(then))
  }
  function noFilm(then: () => void) {
    drop()
    film = undefined
    mid.classList.add('nofilm')
    still.src = withBase(`/design/loop-${theme}.webp`)
    then()
  }
  function play() {
    if (reduced || gone) return
    chosen = true
    if (t >= T.end) t = 0
    if (!film) return run()
    const start = () => {
      if (!film) return run()
      video.onplaying = () => {
        video.classList.add('live')
        run()
      }
      video.onended = end
      video.play().catch(() => label())
    }
    if (video.getAttribute('src')) return start()
    if (pending === gen) return // the film is already on its way
    pending = gen
    const av1 = video.canPlayType('video/webm; codecs="av01.0.05M.08"')
    load(av1 ? '.webm' : '.mp4', gen, start)
  }
  // from the first frame, whether it was playing, paused or over
  function restart() {
    if (reduced) return
    halt()
    t = 0
    if (video.getAttribute('src')) {
      video.pause() // so that play() reports 'playing' again
      video.currentTime = 0
    }
    draw(0)
    play()
  }
  function hold() {
    halt()
    if (film) video.pause()
    label()
  }
  // back to the first frame of the chosen example, nothing playing
  function reset() {
    gen++
    halt()
    drop()
    film = FILMS[name()] as typeof film
    mid.classList.toggle('nofilm', !film)
    badges.forEach((b) => b.classList.remove('on', 'cur'))
    if (reduced) {
      still.src = film ? file('-end.webp') : withBase(`/design/loop-${theme}.webp`)
      badges.forEach((b, i) => {
        if (!film) return
        b.classList.add('on')
        b.style.left = film[i].closed[0] + '%'
        b.style.top = film[i].closed[1] + '%'
      })
      return
    }
    loop.classList.add('anim')
    still.src = film ? file('-start.webp') : withBase(`/design/loop-${theme}.webp`)
    ctl.hidden = false
    t = 0
    draw(0)
    label()
  }
  function select(i: number) {
    ex = i
    tabs.forEach((tab, j) => {
      tab.setAttribute('aria-selected', String(i === j))
      tab.tabIndex = i === j ? 0 : -1
    })
    panels.forEach((p, j) => p.classList.toggle('shown', i === j))
    reset()
  }
  function choose(i: number) {
    chosen = true
    const same = i === ex
    if (!same) select(i)
    if (narrow.matches) loop.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' })
    if (same) restart()
    else play()
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => choose(i)
    tab.onkeydown = (e) => {
      const n = tabs.length
      const d = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key]
      const j = d ? (i + d + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null
      if (j === null) return
      e.preventDefault()
      tabs[j].focus()
      choose(j)
    }
  })
  pause.onclick = () => (running ? hold() : play())
  replay.onclick = restart

  el.classList.add('js')
  select(0)
  // example 1 plays once, when most of the cabinet is in view
  const observer = new IntersectionObserver((entries, o) => {
    if (entries[entries.length - 1].intersectionRatio < 0.6) return
    o.disconnect()
    if (!chosen) play()
  }, { threshold: 0.6 })
  // on narrow screens the panel comes first, so it starts the play
  if (!reduced) observer.observe($(narrow.matches ? '.panels' : '.stage'))

  return () => {
    gone = true
    observer.disconnect()
    halt()
    drop()
  }
}
