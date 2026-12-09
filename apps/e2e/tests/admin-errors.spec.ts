import { expect, test } from '@playwright/test'
import { AdminPage } from '../pages/admin.js'
import { adminApiContext } from '../helpers/api.js'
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
    // The insert is fire-and-forget after the 204: wait until it is stored
    const api = await adminApiContext()
    await expect
      .poll(async () => JSON.stringify(await (await api.get('/api/admin/errors')).json()))
      .toContain(marker)

    const admin = new AdminPage(page)
    await admin.login()
    await gotoHydrated(page, '/admin/errors')
    const row = page.getByTestId('admin-errors').getByText(`[web] /products: ${marker}`)
    await expect(row).toBeVisible()
  })
})
