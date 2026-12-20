/**
 * After a deploy, open tabs still request the old hashed chunks: reload on any failed chunk, not only route chunks.
 * Nuxt's `emitRouteChunkError: 'automatic-immediate'` does that too, but it also reloads every open tab
 * the moment the hourly build check sees a new deploy: mid-input, with nothing broken.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  let target: string | undefined
  addRouteMiddleware((to) => {
    target = to.fullPath
  })
  // reloadNuxtApp reloads one path at most once per 10 s, so a chunk that is really missing cannot loop.
  // One leading slash: it reads "//x" as another host and throws.
  nuxtApp.hook('app:chunkError', () =>
    reloadNuxtApp({
      path: (target ?? router.currentRoute.value.fullPath).replace(/^\/+/, '/'),
      persistState: true,
    }),
  )
})
