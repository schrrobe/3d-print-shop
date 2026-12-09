/**
 * Reports Nuxt-SSR errors (status >= 500) to the admin error log — straight to
 * the API, not through our own /api proxy.
 */
export default defineNitroPlugin((nitroApp) => {
  const { apiOrigin } = useRuntimeConfig()
  nitroApp.hooks.hook('error', (error, { event }) => {
    const status = (error as { statusCode?: number }).statusCode ?? 500
    if (status < 500) return
    $fetch(`${apiOrigin}/api/client-errors`, {
      method: 'POST',
      // the API drops requests without a user agent as bots
      headers: { 'user-agent': 'kaliberbox-ssr' },
      body: {
        source: 'ssr',
        message: error.message.slice(0, 500) || 'Unknown error',
        stack: error.stack?.slice(0, 4000),
        path: event?.path.split('?')[0]?.slice(0, 500),
      },
    }).catch(() => {})
  })
})
