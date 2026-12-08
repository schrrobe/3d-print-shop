import { expect, test } from '@playwright/test'
import { AdminPage } from '../pages/admin.js'
import { gotoHydrated } from '../helpers/hydration.js'

test.describe('admin error log', () => {
  test('a browser error shows up on the error page', async ({ page }) => {
    const marker = `e2e-client-error-${Date.now()}`
    await gotoHydrated(page, '/products')
    const reported = page.waitForResponse(
      (r) => r.url().endsWith('/api/client-errors') && r.status() === 204,
    )
    // Uncaught error with e.error set → errors.client.ts reports it
    await page.evaluate(
      (m) =>
        setTimeout(() => {
          throw new Error(m)
        }),
      marker,
    )
    await reported

    const admin = new AdminPage(page)
    await admin.login()
    await gotoHydrated(page, '/admin/errors')
    const row = page.getByTestId('admin-errors').getByText(`[web] /products: ${marker}`)
    await expect(row).toBeVisible()
  })
})
