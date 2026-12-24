import { createApp, h, nextTick } from 'vue'
import { describe, expect, it } from 'vitest'
import PsSocialPostEditor from '../src/components/PsSocialPostEditor.vue'

describe('PsSocialPostEditor', () => {
  it('keeps the caption link utm_source in step with the platforms', async () => {
    const el = document.createElement('div')
    document.body.append(el)
    const app = createApp({
      render: () =>
        h(PsSocialPostEditor, {
          siteUrl: 'https://shop.test',
          products: [
            { id: 'p1', slug: 'box-9mm', name: 'Box 9mm', description: 'Text', priceCents: 1490, images: [] },
          ],
        }),
    })
    app.mount(el)

    const select = el.querySelector<HTMLSelectElement>('[data-testid="social-product-select"]')!
    select.value = 'p1'
    select.dispatchEvent(new Event('change'))
    await nextTick()
    const caption = el.querySelector<HTMLTextAreaElement>('[data-testid="social-caption"] textarea, textarea[data-testid="social-caption"]')!
    expect(caption.value).toContain('/products/box-9mm?utm_source=instagram&utm_medium=social&utm_campaign=box-9mm')

    caption.value = `Eigener Text\n${caption.value}`
    caption.dispatchEvent(new Event('input'))
    el.querySelector<HTMLInputElement>('[data-testid="social-platform-facebook"]')!.dispatchEvent(new Event('change'))
    await nextTick()
    await nextTick()
    expect(caption.value).toContain('utm_source=social&')
    expect(caption.value).not.toContain('utm_source=instagram')
    expect(caption.value.startsWith('Eigener Text\n')).toBe(true)
    app.unmount()
  })
})
