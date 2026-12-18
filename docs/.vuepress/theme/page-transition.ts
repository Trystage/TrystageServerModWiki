import { reactive } from 'vue'
import { resolveRoute } from 'vuepress/client'

/**
 * Page transition controller.
 *
 * Loading uses only the bottom progress bar; the page stays visible
 * underneath and is blurred (backdrop blur) while a navigation loads.
 *
 * - In-page navigation (link click / search / back & forward):
 *     the current page is blurred, its target route is preloaded, then the
 *     new page's images are preloaded, then the blur is removed and the new
 *     page is revealed.
 * - Direct visit (first load):
 *     no fade-in / fade-out of a whole-screen sheet: just the bottom
 *     progress bar while the page is preloaded.
 */

/** Duration of the blur fading in / out. */
const BLUR_FADE_MS = 300
/** The route preload is stretched to at least this long (0 = no minimum). */
const MIN_PRELOAD_MS = 0
/** After the preload has finished, wait this long before revealing (0 = none). */
const WAIT_AFTER_PRELOAD_MS = 0

interface RouterLike {
  beforeEach(guard: (to: RouteLike, from: RouteLike) => unknown): void
  afterEach(callback: (to: RouteLike, from: RouteLike, failure?: unknown) => void): void
  onError(callback: (error: unknown) => void): void
  push?(to: string): unknown
}

interface RouteLike {
  path: string
  fullPath: string
  matched: unknown[]
}

/**
 * Transition state. The initial values are also what the server-rendered
 * markup renders (an inactive bar), so hydration always matches. The
 * direct-visit bar is the static boot bar painted by the page template,
 * driven directly from `startDirectVisit`.
 */
export const pageTransition = reactive({
  /** the bottom progress bar is visible (loading in progress) */
  active: false,
  /** progress bar fill, 0..100 */
  progress: 0,
  /** the page underneath the bar is blurred (in-page navigation) */
  blurred: false,
})

const delay = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

/** Resolves after the next animation frame; a timeout covers background
 *  tabs, where animation frames may be throttled. */
function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    const fallback = window.setTimeout(resolve, 120)
    window.requestAnimationFrame(() => {
      window.clearTimeout(fallback)
      resolve()
    })
  })
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Loads the page chunk of a route. The module system caches it, so the
 *  router's own `beforeResolve` load afterwards resolves instantly. */
async function preloadRoute(fullPath: string): Promise<void> {
  try {
    await resolveRoute(fullPath).loader()
  } catch {
    // A failed preload must not block navigation; the router will retry.
  }
}

/** Resolves once the image has finished loading and decoding. Broken images
 *  resolve too — they must not keep the page hidden. There is no timeout:
 *  every image of the page has to be ready before the page is shown. */
function loadImage(image: HTMLImageElement): Promise<void> {
  const decode = (): Promise<void> =>
    typeof image.decode === 'function' ? image.decode().catch(() => undefined) : Promise.resolve()
  const loaded = new Promise<void>((resolve) => {
    const done = (): void => {
      image.removeEventListener('load', done)
      image.removeEventListener('error', done)
      resolve()
    }
    if (image.complete) {
      // A decoded image will never fire `load` again; a srcset image that is
      // still downloading can already report `complete`, so wait for the
      // event in that case.
      if (image.naturalWidth > 0) {
        done()
        return
      }
      image.addEventListener('load', done)
      image.addEventListener('error', done)
      // Let the browser settle whether a pending image is really broken.
      window.setTimeout(done, 1500)
      return
    }
    image.addEventListener('load', done)
    image.addEventListener('error', done)
  })
  return loaded.then(decode)
}

/** URLs of the CSS background images currently rendered on the page. */
function backgroundImageUrls(): string[] {
  const urls: string[] = []
  for (const element of Array.from(document.querySelectorAll<HTMLElement>('*'))) {
    const background = getComputedStyle(element).backgroundImage
    if (!background || background === 'none') continue
    for (const match of background.matchAll(/url\((["']?)(.*?)\1\)/g)) {
      const url = new URL(match[2], window.location.href).href
      if (/^https?:/.test(url)) urls.push(url)
    }
  }
  return urls
}

/** Preloads every image of the page currently in the DOM — `<img>` elements
 *  and CSS background images — and resolves when all of them are loaded and
 *  decoded. */
async function preloadPageImages(): Promise<void> {
  const images: HTMLImageElement[] = Array.from(document.images)
  for (const url of backgroundImageUrls()) {
    const image = new Image()
    image.decoding = 'async'
    image.src = url
    images.push(image)
  }
  await Promise.allSettled(images.map(loadImage))
}
let runId = 0
let progressTimer = 0
let resetTimer = 0
let bootStarted = false
/** Which transition run owns a navigation, so a cancelled / superseded
 *  navigation cannot tear down the state of the one that replaced it. */
const runByRoute = new WeakMap<object, number>()

function stopTimers(): void {
  if (progressTimer) {
    window.clearInterval(progressTimer)
    progressTimer = 0
  }
  if (resetTimer) {
    window.clearTimeout(resetTimer)
    resetTimer = 0
  }
}

/** Creeps the fill towards the cap while the page is still loading. */
function creepProgress(to = 85, step = 3, everyMs = 90): void {
  if (progressTimer) window.clearInterval(progressTimer)
  progressTimer = window.setInterval(() => {
    if (pageTransition.progress < to) {
      pageTransition.progress = Math.min(to, pageTransition.progress + step)
    }
  }, everyMs)
}

/** Drops the direct-visit boot bar if it is still around (an in-page
 *  navigation may start before a slow direct visit has finished). */
function removeBootBar(): void {
  document.getElementById('page-boot')?.remove()
}

/** Reflects the blur state onto the document so CSS can make the blurred
 *  page non-interactive while the loading bar is up. */
function setBlurred(blurred: boolean): void {
  pageTransition.blurred = blurred
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('is-page-blurred', blurred)
  }
}

/** Toggles the document-level "loading" flag (blocks pointer events on the
 *  page under the bar) and marks the page as revealed (main page opacity). */
function setPageLoading(loading: boolean): void {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('is-page-loading', loading)
}

/** Snaps the state away without waiting for the preload (failed or
 *  superseded navigation). */
function finishInstantly(): void {
  stopTimers()
  pageTransition.progress = 0
  pageTransition.active = false
  setBlurred(false)
  setPageLoading(false)
  document.documentElement.classList.add('page-ready')
  removeBootBar()
}

/** Hides the bar and removes the blur, revealing the page. */
function revealPage(): void {
  const currentRun = runId
  const duration = prefersReducedMotion() ? 0 : BLUR_FADE_MS
  pageTransition.active = false
  setBlurred(false)
  setPageLoading(false)
  pageTransition.progress = 100
  resetTimer = window.setTimeout(() => {
    if (currentRun !== runId) return
    pageTransition.progress = 0
    resetTimer = 0
  }, duration)
}

/**
 * Direct visit: the page starts hidden (`#app` at opacity 0, set by the page
 * template) with only the boot bar painted from the first frame. Preload the
 * page, then fade the page in
 * and hide the bar.
 *
 * Called from the layout's `onMounted`, i.e. once the app has actually
 * rendered its first page.
 */
export function startDirectVisit(): void {
  if (bootStarted) return
  const bar = document.getElementById('page-boot')
  bootStarted = true
  if (typeof document !== 'undefined') {
    // The page is mid-load: block interaction until it is revealed.
    setPageLoading(true)
  }
  // A page without the static boot bar (e.g. a shell that was served
  // without the theme template) still has to be revealed.
  if (!bar) {
    document.documentElement.classList.add('page-ready')
    setPageLoading(false)
    return
  }

  const fill = bar.querySelector<HTMLElement>('.page-sheet__fill')
  const syncFill = (value: number): void => {
    if (fill) fill.style.width = `${value}%`
  }

  let progress = 4
  syncFill(progress)
  const creep = window.setInterval(() => {
    if (progress < 85) {
      progress = Math.min(85, progress + 3)
      syncFill(progress)
    }
  }, 90)

  void (async () => {
    // Preload everything the page needs: its JS chunk, web fonts, and every
    // image on the page (broken images do not block, but nothing is revealed
    // before all real images have loaded and decoded).
    const preloadStart = performance.now()
    try {
      const { pathname, search, hash } = window.location
      await Promise.allSettled([
        resolveRoute(pathname + search + hash).loader(),
        document.fonts?.ready,
        preloadPageImages(),
      ])
    } catch {
      // Never let a failed preload keep the boot bar on screen.
    }

    // Minimum preload time (0 = no extra wait).
    const preloadElapsed = performance.now() - preloadStart
    if (MIN_PRELOAD_MS > 0 && preloadElapsed < MIN_PRELOAD_MS) {
      await delay(MIN_PRELOAD_MS - preloadElapsed)
    }

    window.clearInterval(creep)
    progress = 85
    syncFill(progress)

    // Preload first, then the post-preload wait (0 = no extra wait).
    if (WAIT_AFTER_PRELOAD_MS > 0) await delay(WAIT_AFTER_PRELOAD_MS)

    progress = 100
    syncFill(progress)

    // Fade the page in (opacity 0 -> 1, via `page-ready`) while the bar
    // hides, then drop the bar from the DOM.
    document.documentElement.classList.add('page-ready')
    setPageLoading(false)

    const finished = (): void => bar.remove()
    if (prefersReducedMotion()) {
      bar.remove()
      return
    }
    bar.classList.remove('is-active')
    bar.style.opacity = '0'
    bar.addEventListener('transitionend', finished, { once: true })
    window.setTimeout(finished, BLUR_FADE_MS + 120)
  })()
}

/** Page transitions are synchronous SPA navigation only; native anchors
 *  (the brand logo, external links) trigger a real document load, which
 *  the boot bar in the page template turns into a bar-only load. */
function isInternalNavigation(event: MouseEvent, anchor: HTMLAnchorElement): boolean {
  if (event.defaultPrevented) return false
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false
  if (anchor.target && anchor.target !== '_self') return false
  if (anchor.hasAttribute('download')) return false

  const href = anchor.getAttribute('href')
  if (!href || href.startsWith('#')) return false

  const url = new URL(anchor.href, window.location.href)
  if (url.origin !== window.location.origin) return false
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false

  // Same document: only the fragment / query changes, no page transition.
  if (url.pathname === window.location.pathname && url.search === window.location.search) return false
  return true
}

/** The brand logo is a plain anchor; route it through the router so it gets
 *  the same transition as every other in-site link. */
function bindNativeAnchors(router: RouterLike): void {
  document.addEventListener('click', (event) => {
    const target = event.target
    if (!(target instanceof Element)) return
    const anchor = target.closest('a.brand')
    if (!(anchor instanceof HTMLAnchorElement)) return
    if (!isInternalNavigation(event, anchor)) return
    if (typeof router.push !== 'function') return
    event.preventDefault()
    void router.push(new URL(anchor.href, window.location.href).pathname)
  })
}

export function setupPageTransition(router: RouterLike): void {
  // Transitions are a browser-only concern; SSR renders pages statically.
  if (typeof window === 'undefined') return

  // The client bundle runs right after the document has been parsed, so the
  // direct-visit boot bar (if any) is armed here; the actual preload
  // sequence starts from the layout's `onMounted` (see `startDirectVisit`).
  bindNativeAnchors(router)

  router.beforeEach(async (to, from) => {
    // First navigation. A direct load has no fade of its own: the boot bar
    // painted by the page template is hidden by `startDirectVisit`.
    if (!from.matched.length) return true
    // Same page (hash / query only): let the browser handle it.
    if (to.path === from.path) return true

    const currentRun = ++runId
    runByRoute.set(to, currentRun)
    stopTimers()
    removeBootBar()

    // Blur the current page and show the bottom progress bar.
    pageTransition.active = true
    setBlurred(true)
    setPageLoading(true)
    pageTransition.progress = 8

    // The preload and the blur-in run together; the preload timing is
    // measured from here, so the blur never shortens the minimum.
    await nextFrame()
    if (currentRun !== runId) return false

    creepProgress()

    // Preload the target page's chunk and let the router render it; the
    // new page's images are then waited for in `afterEach` before revealing.
    const preloadStart = performance.now()
    await preloadRoute(to.fullPath)
    if (currentRun !== runId) return false

    // Minimum preload time (0 = no extra wait).
    const preloadElapsed = performance.now() - preloadStart
    if (MIN_PRELOAD_MS > 0 && preloadElapsed < MIN_PRELOAD_MS) {
      await delay(MIN_PRELOAD_MS - preloadElapsed)
      if (currentRun !== runId) return false
    }

    return true
  })

  router.afterEach((to, _from, failure) => {
    if (!pageTransition.active) return
    // A cancelled / superseded navigation belongs to an older run: the
    // state now belongs to the navigation that replaced it.
    if (runByRoute.has(to) && runByRoute.get(to) !== runId) return
    if (failure) {
      runId++
      finishInstantly()
      return
    }

    const currentRun = runId
    const finishNavigation = (): void => {
      if (currentRun !== runId) return
      // Wait until every image of the new page has loaded and decoded — this
      // is part of the preload — keep the minimum preload time (0 = none),
      // fill the bar, wait the post-preload delay (0 = none), and only then
      // reveal the page.
      const preloadStart = performance.now()
      void preloadPageImages().then(async () => {
        if (currentRun !== runId) return
        const elapsed = performance.now() - preloadStart
        if (MIN_PRELOAD_MS > 0 && elapsed < MIN_PRELOAD_MS) {
          await delay(MIN_PRELOAD_MS - elapsed)
          if (currentRun !== runId) return
        }
        stopTimers()
        pageTransition.progress = 100
        if (WAIT_AFTER_PRELOAD_MS > 0) await delay(WAIT_AFTER_PRELOAD_MS)
        if (currentRun !== runId) return
        revealPage()
      })
    }
    // Let the new page render underneath the still-opaque state, then wait
    // for its images before revealing it.
    window.requestAnimationFrame(() => window.requestAnimationFrame(finishNavigation))
  })

  router.onError(() => {
    runId++
    finishInstantly()
  })
}
