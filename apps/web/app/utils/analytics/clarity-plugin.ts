/**
 * Minimal Microsoft Clarity plugin for the `analytics` library.
 * Loaded exclusively after statistics consent (enforced by plugins/analytics.client.ts).
 *
 * Clarity records the whole session, so the tag is injected lazily on the first
 * pageview — and pageviews never fire on token-bearing paths — so a visitor who
 * consents on e.g. /order/<token> is not recorded there. Navigating into or out
 * of such paths is a full page load (beforeEach in analytics.client.ts).
 */

import { isSensitiveTrackingPath } from '@print-shop/utils'

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[] }
const clarityWindow = () => window as unknown as { clarity?: ClarityFn }

export interface ClarityPluginConfig {
  projectId: string
  /** analytics-core flag: false = plugin registered but initialize() skipped */
  enabled?: boolean
}

/** Official snippet, de-minified: queues calls until the tag replaces the stub. */
function injectClarity(projectId: string): void {
  const w = clarityWindow()
  if (w.clarity) return
  const stub: ClarityFn = function (...args: unknown[]) {
    ;(stub.q = stub.q || []).push(args)
  }
  w.clarity = stub
  // Only loaded after statistics consent; ad storage stays denied (no marketing use).
  stub('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' })
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(projectId)}`
  script.dataset.tracker = 'microsoft-clarity'
  document.head.appendChild(script)
}

export default function clarityPlugin(config: ClarityPluginConfig) {
  return {
    name: 'microsoft-clarity',
    config,
    page: () => {
      // The queued pageview can run after a navigation onto a token-bearing path.
      if (isSensitiveTrackingPath(location.pathname)) return
      injectClarity(config.projectId)
    },
    // Clarity tracks clicks/scrolls itself; no custom events forwarded.
    loaded: () => true,
  }
}
