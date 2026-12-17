import { describe, expect, it } from 'vitest'
import {
  calcShippingCents,
  centsUntilFreeShipping,
  christmasDeliveryAvailable,
  isFreeShipping,
  isShippingCountry,
  qualifiesForFreeBox,
  SHIPPING_COUNTRIES,
} from '../src/shipping.js'

describe('shipping', () => {
  it('charges 6,99 € within Germany below 100 €', () => {
    expect(calcShippingCents(1, 'DE')).toBe(699)
    expect(calcShippingCents(9999, 'DE')).toBe(699)
    expect(calcShippingCents(9999, 'de')).toBe(699)
  })

  it('is free within Germany from exactly 100 €', () => {
    expect(calcShippingCents(10000, 'DE')).toBe(0)
    expect(calcShippingCents(999999, 'DE')).toBe(0)
  })

  it('charges DHL zone prices abroad below 200 €, free from 200 €', () => {
    expect(calcShippingCents(1, 'AT')).toBe(1749)
    expect(calcShippingCents(19999, 'SE')).toBe(1749)
    expect(calcShippingCents(9999, 'CH')).toBe(2699)
    expect(calcShippingCents(19999, 'ch')).toBe(2699)
    expect(calcShippingCents(5000, 'IS')).toBe(2999)
    expect(calcShippingCents(20000, 'ch')).toBe(0)
    expect(calcShippingCents(20000, 'IS')).toBe(0)
    expect(calcShippingCents(999999, 'NL')).toBe(0)
  })

  it('charges a flat 50 € to the USA, never free', () => {
    expect(calcShippingCents(1, 'US')).toBe(5000)
    expect(calcShippingCents(999999, 'us')).toBe(5000)
    expect(isFreeShipping(999999, 'US')).toBe(false)
    expect(centsUntilFreeShipping(999999, 'US')).toBe(Infinity)
  })

  it('falls back to the highest European rate for unlisted countries', () => {
    expect(calcShippingCents(5000, 'NO')).toBe(2999)
  })

  it('ships to all EU countries, Switzerland, Iceland and the USA only', () => {
    expect(SHIPPING_COUNTRIES[0]).toBe('DE')
    expect(SHIPPING_COUNTRIES).toHaveLength(30)
    expect(isShippingCountry('us')).toBe(true)
    expect(isShippingCountry('is')).toBe(true)
    expect(isShippingCountry('NO')).toBe(false)
    expect(isShippingCountry('toString')).toBe(false)
  })

  it('costs nothing for an empty cart', () => {
    expect(calcShippingCents(0, 'DE')).toBe(0)
    expect(calcShippingCents(-5, 'AT')).toBe(0)
  })

  it('reports free-shipping state per country', () => {
    expect(isFreeShipping(9999, 'DE')).toBe(false)
    expect(isFreeShipping(10000, 'DE')).toBe(true)
    expect(isFreeShipping(8000, 'NL')).toBe(false)
    expect(isFreeShipping(10000, 'NL')).toBe(false)
    expect(isFreeShipping(20000, 'NL')).toBe(true)
  })

  it('computes cents until free shipping per country', () => {
    expect(centsUntilFreeShipping(9000, 'DE')).toBe(1000)
    expect(centsUntilFreeShipping(10000, 'DE')).toBe(0)
    expect(centsUntilFreeShipping(8000, 'PL')).toBe(12000)
    expect(centsUntilFreeShipping(20000, 'PL')).toBe(0)
  })

  it('grants the free 50 box from exactly 150 €', () => {
    expect(qualifiesForFreeBox(14999)).toBe(false)
    expect(qualifiesForFreeBox(15000)).toBe(true)
  })
})

describe('christmasDeliveryAvailable', () => {
  it('is offered 1 Nov – 15 Dec in Germany only, by Berlin date', () => {
    expect(christmasDeliveryAvailable('DE', new Date('2026-10-31T23:30:00Z'))).toBe(true)
    expect(christmasDeliveryAvailable('de', new Date('2026-12-15T22:59:00Z'))).toBe(true)
    expect(christmasDeliveryAvailable('DE', new Date('2026-12-15T23:00:00Z'))).toBe(false)
    expect(christmasDeliveryAvailable('DE', new Date('2026-10-31T12:00:00Z'))).toBe(false)
    expect(christmasDeliveryAvailable('AT', new Date('2026-12-01T12:00:00Z'))).toBe(false)
  })
})
