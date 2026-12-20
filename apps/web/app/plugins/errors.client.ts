/**
 * Reports browser errors to the admin error log (POST /api/client-errors).
 * Only real crashes: no 4xx, no stale chunk before a reload, no cross-origin "Script error.", no in-app-browser bridge noise, at most 5 per page load.
 */
export default defineNuxtPlugin((nuxtApp) => {
  let sent = 0
  // A stale chunk after a deploy makes Nuxt reload the page; only a chunk that still fails after a reload is a real error.
  // Nuxt reloads through location.href when the URL has a query or the route changes, which counts as
  // "navigate", so its own marker (reloadNuxtApp, valid 10 s) is read too.
  const reloadedByNuxt = () => {
    try {
      return JSON.parse(sessionStorage.getItem('nuxt:reload') || '{}').expires > Date.now()
    } catch {
      return false
    }
  }
  const isReload =
    (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)
      ?.type === 'reload' || reloadedByNuxt()
  const report = (err: unknown) => {
    const status = (err as { statusCode?: number } | null)?.statusCode
    if (sent >= 5 || (status !== undefined && status < 500)) return
    const e = err instanceof Error ? err : new Error(String(err))
    // Android in-app browsers (Instagram, Facebook …) throw this from their own JS bridge, not our code
    if (e.message.includes('Java object is gone')) return
    if (isChunkLoadError(e.message) && !isReload) return
    sent += 1
    // path without query: it can carry order tokens
    $fetch('/api/client-errors', {
      method: 'POST',
      body: {
        source: 'web',
        message: e.message.slice(0, 500) || 'Unknown error',
        stack: e.stack?.slice(0, 4000),
        path: location.pathname.slice(0, 500),
      },
    }).catch(() => {})
  }

  nuxtApp.hook('vue:error', report)
  window.addEventListener('error', (e) => {
    if (e.error) report(e.error)
  })
  window.addEventListener('unhandledrejection', (e) => report(e.reason))
})
