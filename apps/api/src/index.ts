import { createApp } from './app.js'
import { env, isProduction } from './env.js'
import { installErrorLog, startErrorLogPurgeCron } from './lib/error-log.js'
import { loadCompanySettings } from './services/company.js'
import { startSocialPublishingCron } from './services/social/index.js'
import { startTrackingOutboxCron } from './services/tracking/outbox.js'
import { startTrackingMaintenanceCron } from './services/tracking/retention.js'

installErrorLog()

// After installErrorLog, so crashes reach the log. The insert is fire-and-forget:
// give it a moment, then exit — Docker (restart: unless-stopped) brings the API back.
for (const event of ['uncaughtException', 'unhandledRejection'] as const) {
  process.on(event, (reason) => {
    console.error(`[process] ${event}`, reason)
    setTimeout(() => process.exit(1), 500).unref()
  })
}

// Mocks are fine in dev; in production they mean a missing key.
if (isProduction) {
  const fallbacks = [
    !env.STRIPE_SECRET_KEY && 'STRIPE_SECRET_KEY missing → Stripe mock sessions',
    !env.SMTP_HOST && 'SMTP_HOST missing → mails only go to EmailLog',
    env.SOCIAL_PUBLISHING_CRON_ENABLED &&
      env.SOCIAL_PUBLISHING_PROVIDER === 'mock' &&
      'SOCIAL_PUBLISHING_PROVIDER=mock → posts are not published',
    env.TRACKING_OUTBOX_CRON_ENABLED &&
      env.TRACKING_DESTINATIONS_PROVIDER === 'mock' &&
      'TRACKING_DESTINATIONS_PROVIDER=mock → conversions are not sent',
    !env.DHL_API_KEY && 'DHL_API_KEY missing → label creation refused',
  ]
  for (const f of fallbacks) if (f) console.warn(`[startup] ${f}`)
}
await loadCompanySettings()
const app = createApp()

app.listen(env.API_PORT, () => {
  console.info(`[api] listening on ${env.API_URL} (env: ${env.NODE_ENV})`)
})

startErrorLogPurgeCron()
startSocialPublishingCron()
startTrackingMaintenanceCron()
startTrackingOutboxCron()
