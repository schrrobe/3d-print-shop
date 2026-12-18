import { expect, test } from '@playwright/test'
import { ShopPage } from '../pages/shop.js'
import { adminApiContext } from '../helpers/api.js'
import { gotoHydrated } from '../helpers/hydration.js'

test.describe('box configurator', () => {
  for (const [slug, model, count, size] of [
    ['patronenbox-12-gauge-30-shells', 'double-t4-30', '30', 'large'],
    ['patronenbox-22lr-120-112-105-rounds', 'single-t1-120', '120/112/105', 'medium'],
  ] as const) {
    test(`matches the ${count} insert and lid even without a capacity field`, async ({ page }) => {
      const admin = await adminApiContext()
      let id: string | undefined
      try {
        const response = await admin.post('/api/admin/products', {
          data: {
            slug,
            priceCents: 999,
            active: true,
            capacity: null,
            colorSlots: [],
            translations: [{ locale: 'de', name: 'Testbox', description: '' }],
          },
        })
        expect(response.status()).toBe(201)
        id = (await response.json()).product.id
        const request = page.waitForRequest(`**/models/boxes/${model}.glb`)
        await gotoHydrated(page, `/products/${slug}`)
        await request
        const viewer = page.getByTestId('model-viewer')
        await expect(viewer.getByRole('button', { name: 'Box öffnen' })).toBeVisible()
        const canvas = viewer.locator('canvas')
        await expect(canvas).toHaveAccessibleName(new RegExp(`${count} Schuss`))
        await canvas.dispatchEvent('webglcontextlost')
        const drawing = page.getByTestId('product-detail').getByTestId('box-drawing')
        await expect(drawing).toHaveAttribute('data-size', size)
        await expect(drawing).toHaveAttribute('data-capacity', count)
      } finally {
        if (id) await admin.delete(`/api/admin/products/${id}`)
        await admin.dispose()
      }
    })
  }

  test('renders and rotates the double box, with live body, print and name updates', async ({
    page,
  }) => {
    await gotoHydrated(page, '/products/patronenbox-308-win-100')
    await new ShopPage(page).acceptConsent()
    const canvas = page.getByTestId('model-viewer').locator('canvas')
    // Clicks below the fold scroll the page, and the sticky header or a sub-pixel offset then
    // changes the screenshot bytes; capture every frame from the top of the page instead.
    // 'instant' is required: main.css sets scroll-behavior: smooth, so a plain scrollTo animates.
    const shot = async () => {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      return canvas.screenshot()
    }
    await expect(canvas).toBeVisible()
    await expect(page.getByTestId('product-detail').getByTestId('box-drawing')).toHaveCount(0)
    await expect(canvas).toHaveAccessibleName(/\.308 Win.*100/)
    const initial = await shot()
    await canvas.press('ArrowRight')
    const rotated = await shot()
    expect(rotated).not.toEqual(initial)
    await canvas.press('+')
    expect(await shot()).not.toEqual(rotated)
    await page.getByRole('button', { name: '3D-Ansicht zurücksetzen' }).click()
    expect(await shot()).toEqual(initial)
    const picker = page.getByTestId('color-picker')
    await picker.locator('[data-zone="zone_1_main"]').getByLabel('Brand Green').click()
    const green = await shot()
    expect(green).not.toEqual(initial)
    await picker.locator('[data-zone="zone_4_text"]').getByLabel('Deep Black').click()
    const blackPrint = await shot()
    expect(blackPrint).not.toEqual(green)
    const input = page.getByTestId('personalization')
    await input.fill('Robert')
    await expect(canvas).toHaveAccessibleName(/Robert/)
    expect(await shot()).not.toEqual(blackPrint)
    await input.fill('Robert!')
    await expect(canvas).not.toHaveAccessibleName(/Robert/)
    expect(await shot()).toEqual(blackPrint)
  })

  test('opens the box, allows rotation and closes with the current configuration', async ({
    page,
  }) => {
    await gotoHydrated(page, '/products/patronenbox-308-win-100')
    await new ShopPage(page).acceptConsent()
    const viewer = page.getByTestId('model-viewer')
    const canvas = viewer.locator('canvas')
    const open = viewer.getByRole('button', { name: 'Box öffnen' })
    const close = viewer.getByRole('button', { name: 'Box schließen' })
    await expect(open).toBeVisible()
    const closed = await canvas.screenshot()
    // A second click while opening reverses the motion.
    await open.click()
    await expect(viewer).toHaveAttribute('aria-busy', 'true')
    await close.click()
    await expect(viewer).toHaveAttribute('aria-busy', 'false')
    expect(await canvas.screenshot()).toEqual(closed)
    await open.click()
    await expect(viewer).toHaveAttribute('aria-busy', 'true')
    await expect(viewer).toHaveAttribute('aria-busy', 'false')
    const opened = await canvas.screenshot()
    expect(opened).not.toEqual(closed)
    await canvas.press('ArrowLeft')
    expect(await canvas.screenshot()).not.toEqual(opened)
    await canvas.press('Home')
    await viewer.getByRole('button', { name: 'Einsatz herausziehen' }).click()
    await expect(viewer).toHaveAttribute('aria-busy', 'false')
    const extended = await canvas.screenshot()
    expect(extended).not.toEqual(opened)
    await viewer.getByRole('button', { name: 'Box zerlegen' }).click()
    await expect(viewer).toHaveAttribute('aria-busy', 'false')
    expect(await canvas.screenshot()).not.toEqual(extended)
    await viewer.getByRole('button', { name: 'Zusammenbauen' }).click()
    await expect(viewer).toHaveAttribute('aria-busy', 'false')
    expect(await canvas.screenshot()).toEqual(opened)
    // Reversing mid-motion must return to the open box without a jump.
    await viewer.getByRole('button', { name: 'Box zerlegen' }).click()
    await expect(viewer).toHaveAttribute('aria-busy', 'true')
    await viewer.getByRole('button', { name: 'Zusammenbauen' }).click()
    await expect(viewer).toHaveAttribute('aria-busy', 'false')
    expect(await canvas.screenshot()).toEqual(opened)
    await page
      .getByTestId('color-picker')
      .locator('[data-zone="zone_1_main"]')
      .getByLabel('Brand Green')
      .click()
    expect(await canvas.screenshot()).not.toEqual(opened)
    await page.getByTestId('personalization').fill('Nora')
    await close.click()
    await expect(viewer).toHaveAttribute('aria-busy', 'false')
    await expect(open).toBeVisible()
    await expect(canvas).toHaveAccessibleName(/Brand Green.*Nora/)
    expect(await canvas.screenshot()).not.toEqual(closed)
  })

  test('keeps one cartridge or both full inserts when closing and reopening', async ({ page }) => {
    // Keep the cartridge control above the fold so clicks don't shift the sticky canvas.
    await page.setViewportSize({ width: 1280, height: 1000 })
    await gotoHydrated(page, '/products/patronenbox-308-win-100')
    await new ShopPage(page).acceptConsent()
    const viewer = page.getByTestId('model-viewer')
    const canvas = viewer.locator('canvas')
    const insert = viewer.getByRole('button', { name: 'Patrone einsetzen' })
    const fill = viewer.getByRole('button', { name: 'Auf 100 Patronen auffüllen' })
    const remove = viewer.getByRole('button', { name: 'Alle Patronen herausnehmen' })
    const idle = () => expect(viewer).toHaveAttribute('aria-busy', 'false')
    await expect(canvas).toBeVisible()
    await expect(insert).toHaveCount(0)
    const closed = await canvas.screenshot()
    await viewer.getByRole('button', { name: 'Box öffnen' }).click()
    await idle()
    const empty = await canvas.screenshot()
    await insert.click()
    await expect(viewer).toHaveAttribute('aria-busy', 'true')
    await fill.click()
    await remove.click()
    await idle()
    expect((await canvas.screenshot()).equals(empty)).toBe(true)
    await insert.click()
    await idle()
    const one = await canvas.screenshot()
    expect(one.equals(empty)).toBe(false)
    await viewer.getByRole('button', { name: 'Box schließen' }).click()
    await idle()
    await expect(fill).toHaveCount(0)
    await viewer.getByRole('button', { name: 'Box öffnen' }).click()
    await idle()
    await expect(fill).toBeEnabled()
    expect((await canvas.screenshot()).equals(one)).toBe(true)
    await fill.click()
    await idle()
    const full = await canvas.screenshot()
    expect(full.equals(one)).toBe(false)
    expect(full.equals(empty)).toBe(false)
    await viewer.getByRole('button', { name: 'Box zerlegen' }).click()
    await idle()
    const loadedParts = await canvas.screenshot()
    await remove.click()
    await idle()
    expect((await canvas.screenshot()).equals(loadedParts)).toBe(false)
    await insert.click()
    await fill.click()
    await idle()
    expect((await canvas.screenshot()).equals(loadedParts)).toBe(true)
    await viewer.getByRole('button', { name: 'Box schließen' }).click()
    await idle()
    await expect(remove).toHaveCount(0)
    expect((await canvas.screenshot()).equals(closed)).toBe(true)
    await viewer.getByRole('button', { name: 'Box öffnen' }).click()
    await idle()
    await expect(remove).toBeEnabled()
    expect((await canvas.screenshot()).equals(full)).toBe(true)
    await remove.click()
    await idle()
    await expect(insert).toBeEnabled()
    expect((await canvas.screenshot()).equals(empty)).toBe(true)
  })

  test('fits the single box on mobile and supports dragging', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await gotoHydrated(page, '/products/patronenbox-9mm-luger-50')
    await new ShopPage(page).acceptConsent()
    const canvas = page.getByTestId('model-viewer').locator('canvas')
    await expect(canvas).toBeVisible()
    await expect(canvas).toHaveCSS('touch-action', 'none')
    const initial = await canvas.screenshot()
    const bounds = await canvas.boundingBox()
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(390)
    await canvas.hover()
    await page.mouse.down()
    await page.mouse.move(bounds!.x + 40, bounds!.y + 90, { steps: 5 })
    await page.mouse.up()
    expect(await canvas.screenshot()).not.toEqual(initial)
    await canvas.press('Home')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const viewer = page.getByTestId('model-viewer')
    await viewer.getByRole('button', { name: 'Box öffnen' }).click()
    expect(await viewer.getAttribute('aria-busy')).toBe('false')
    expect(await canvas.screenshot()).not.toEqual(initial)
    await viewer.getByRole('button', { name: 'Box schließen' }).click()
    expect(await canvas.screenshot()).toEqual(initial)
    await viewer.getByRole('button', { name: 'Box zerlegen' }).click()
    expect(await viewer.getAttribute('aria-busy')).toBe('false')
    await viewer.getByRole('button', { name: 'Patrone einsetzen' }).click()
    expect(await viewer.getAttribute('aria-busy')).toBe('false')
    await viewer.getByRole('button', { name: 'Einsatz zeigen' }).click()
    await viewer.getByRole('button', { name: 'Auf 50 Patronen auffüllen' }).click()
    expect(await viewer.getAttribute('aria-busy')).toBe('false')
    await viewer.getByRole('button', { name: 'Box schließen' }).click()
    await viewer.getByRole('button', { name: 'Einsatz herausziehen' }).click()
    await viewer.getByRole('button', { name: 'Alle Patronen herausnehmen' }).click()
    await viewer.getByRole('button', { name: 'Einsatz einschieben' }).click()
    await viewer.getByRole('button', { name: 'Box schließen' }).click()
    // The cartridge button scrolls below the fold on mobile.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    expect((await canvas.screenshot()).equals(initial)).toBe(true)
  })

  test('uses the live drawing when the preview cannot load', async ({ page }) => {
    await page.route('**/models/boxes/*.glb', (route) => route.abort())
    const request = page.waitForRequest('**/models/boxes/double-high.glb')
    await gotoHydrated(page, '/products/patronenbox-308-win-100')
    await request
    const drawing = page.getByTestId('product-detail').getByTestId('box-drawing')
    await expect(drawing).toBeVisible()
    await expect(drawing).toHaveAttribute('data-capacity', '100')
    await expect(drawing).toHaveAttribute('data-cartridge', '308-win')
  })

  test('keeps the name and colours if WebGL stops working', async ({ page }) => {
    await gotoHydrated(page, '/products/patronenbox-9mm-luger-50')
    await new ShopPage(page).acceptConsent()
    const canvas = page.getByTestId('model-viewer').locator('canvas')
    await expect(canvas).toBeVisible()
    const picker = page.getByTestId('color-picker')
    await picker.locator('[data-zone="zone_4_text"]').getByLabel('Signal Red').click()
    await page.getByTestId('personalization').fill('Müller')
    await canvas.dispatchEvent('webglcontextlost')
    await expect(canvas).toBeHidden()
    const name = page.getByTestId('product-detail').getByTestId('box-drawing-name')
    await expect(name).toHaveText('Müller')
    await expect(name).toHaveAttribute('fill', '#d23f31')
  })

  test('size switch keeps colours and the name on the new box', async ({ page }) => {
    await gotoHydrated(page, '/products/patronenbox-9mm-luger-50')
    await new ShopPage(page).acceptConsent()
    const swatch = page
      .getByTestId('color-picker')
      .locator('[data-zone="zone_1_main"]')
      .getByTestId('color-swatch')
      .nth(2)
    await swatch.click()
    await page.getByTestId('personalization').fill('Nora')
    const chosen = await swatch.getAttribute('aria-label')
    await page.getByTestId('size-switch').getByRole('link', { name: /100/ }).click()
    await page.waitForURL(/patronenbox-9mm-luger-100/)
    await expect(page.getByTestId('model-viewer').locator('canvas')).toHaveAccessibleName(
      /100.*Nora/,
    )
    await expect(page.getByTestId('personalization')).toHaveValue('Nora')
    await expect(
      page
        .getByTestId('color-picker')
        .locator('[data-zone="zone_1_main"]')
        .getByLabel(chosen!, { exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  test('shows color zones with global colors', async ({ page }) => {
    await gotoHydrated(page, '/products/patronenbox-308-win-100')
    const picker = page.getByTestId('color-picker')
    await expect(picker).toBeVisible()
    // cartridge boxes have two zones: Box + Beschriftung
    for (const zone of ['zone_1_main', 'zone_4_text']) {
      await expect(picker.locator(`[data-zone="${zone}"]`)).toBeVisible()
    }
    // one swatch per active global color (count via public api — other tests may add colors)
    const response = await page.request.get('http://localhost:3001/api/colors')
    const { colors } = (await response.json()) as { colors: unknown[] }
    await expect(
      picker.locator('[data-zone="zone_1_main"]').getByTestId('color-swatch'),
    ).toHaveCount(colors.length)
  })

  test('selecting a color updates the selection state', async ({ page }) => {
    await gotoHydrated(page, '/products/patronenbox-9mm-luger-50')
    await new ShopPage(page).acceptConsent()
    const zone = page.getByTestId('color-picker').locator('[data-zone="zone_1_main"]')
    const swatch = zone.getByTestId('color-swatch').nth(3)
    await swatch.click()
    await expect(swatch).toHaveAttribute('aria-pressed', 'true')
  })

  test('configured colors end up in the cart line', async ({ page }) => {
    const shop = new ShopPage(page)
    await gotoHydrated(page, '/products/patronenbox-9mm-luger-50')
    await shop.acceptConsent()
    await page
      .getByTestId('color-picker')
      .locator('[data-zone="zone_1_main"]')
      .getByTestId('color-swatch')
      .first()
      .click()
    await page.getByTestId('add-to-cart').click()
    await gotoHydrated(page, '/cart')
    await expect(page.getByTestId('cart-item')).toHaveCount(1)
  })

  test('lid and latches read the product caliber; lettering is not editable', async ({ page }) => {
    const shop = new ShopPage(page)
    await page.route('**/models/boxes/*.glb', (route) => route.abort())
    await gotoHydrated(page, '/products/patronenbox-9mm-luger-50')
    await shop.acceptConsent()
    const drawing = page.getByTestId('product-detail').getByTestId('box-drawing')

    await expect(drawing.locator('text')).toHaveText(['9 mm Luger', '9 mm Luger'])
    await expect(page.getByTestId('label-text')).toHaveCount(0)
    await expect(page.getByTestId('color-picker')).toContainText('Schriftfarbe')
  })

  test('personalisation is drawn above the cartridge, invalid input is not', async ({ page }) => {
    await page.route('**/models/boxes/*.glb', (route) => route.abort())
    await gotoHydrated(page, '/products/patronenbox-9mm-luger-50')
    const drawing = page.getByTestId('product-detail').getByTestId('box-drawing')
    const input = page.getByTestId('personalization')

    await input.fill('Robert')
    await expect(drawing.locator('text')).toHaveText(['Robert', '9 mm Luger', '9 mm Luger'])
    const nameBox = await drawing.getByTestId('box-drawing-name').boundingBox()
    const iconBox = await drawing.locator('path').first().boundingBox()
    expect(nameBox!.y + nameBox!.height).toBeLessThan(iconBox!.y)

    await input.fill('Robert!')
    await expect(drawing.getByTestId('box-drawing-name')).toHaveCount(0)
  })
})
