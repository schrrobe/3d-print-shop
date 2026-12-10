import { createApp, h, nextTick, ref } from 'vue'
import { describe, expect, it } from 'vitest'
import PsSelect from '../src/components/PsSelect.vue'

const flush = async () => {
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0))
  await nextTick()
}

describe('PsSelect', () => {
  it('supports an empty-string "none" option (radix-vue forbids value="")', async () => {
    const model = ref('u1')
    const el = document.createElement('div')
    document.body.append(el)
    const app = createApp({
      render: () =>
        h(PsSelect, {
          modelValue: model.value,
          'onUpdate:modelValue': (v: string) => (model.value = v),
          options: [
            { value: '', label: 'Niemand' },
            { value: 'u1', label: 'Anna' },
          ],
        }),
    })
    const errors: unknown[] = []
    app.config.errorHandler = (err) => errors.push(err)
    app.mount(el)

    el.querySelector('button')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await flush()
    expect(errors).toEqual([])

    const none = [...document.querySelectorAll('[role="option"]')].find((o) => o.textContent?.includes('Niemand'))
    expect(none).toBeTruthy()
    none!.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
    await flush()
    expect(model.value).toBe('')
    expect(el.querySelector('button')!.textContent).toContain('Niemand')
    app.unmount()
  })
})
