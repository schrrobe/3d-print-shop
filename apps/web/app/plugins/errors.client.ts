/**
 * Reports browser errors to the admin error log (POST /api/client-errors).
 * Only real crashes: no 4xx, no cross-origin "Script error.", at most 5 per page load.
 */
export default defineNuxtPlugin((nuxtApp) => {
  let sent = 0
  const report = (err: unknown) => {
    const status = (err as { statusCode?: number } | null)?.statusCode
    if (sent >= 5 || (status !== undefined && status < 500)) return
    sent += 1
    const e = err instanceof Error ? err : new Error(String(err))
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
