import { describe, expect, it } from 'vitest'
import { UPLOAD_TERMS_VERSION } from '@print-shop/utils'
import {
  addressSchema,
  caliberCreateSchema,
  checkoutIdempotencyKeySchema,
  checkoutSchema,
  colorCreateSchema,
  consentLogSchema,
  deliveryAddressSchema,
  emailDomainTypo,
  loginSchema,
  orderUpdateSchema,
  productCreateSchema,
  productUpdateSchema,
  quoteCreateSchema,
  uploadedFileMetaSchema,
  uploadRequestSchema,
} from '../src/index.js'

const validAddress = {
  firstName: 'Max',
  lastName: 'Mustermann',
  street: 'Musterstraße 1',
  zip: '12345',
  city: 'Berlin',
  country: 'DE',
  email: 'max@example.com',
}

describe('addressSchema', () => {
  it('accepts a valid address', () => {
    expect(addressSchema.safeParse(validAddress).success).toBe(true)
  })

  it('rejects invalid email and country', () => {
    expect(addressSchema.safeParse({ ...validAddress, email: 'nope' }).success).toBe(false)
    expect(addressSchema.safeParse({ ...validAddress, country: 'DEU' }).success).toBe(false)
  })

  it('accepts umlauts and accents but rejects non-Latin script', () => {
    const latin = {
      firstName: 'Zoë',
      lastName: 'Müller-Łukasz',
      street: 'Rue Émile 3',
      city: 'Brno-Žabovřesky',
    }
    expect(addressSchema.safeParse({ ...validAddress, ...latin }).success).toBe(true)
    for (const field of ['firstName', 'lastName', 'company', 'street', 'zip', 'city']) {
      expect(addressSchema.safeParse({ ...validAddress, [field]: 'София 1000' }).success).toBe(
        false,
      )
    }
  })

  it('requires 5-digit postcodes for Germany only', () => {
    const zip = (country: string, zip: string) =>
      addressSchema.safeParse({ ...validAddress, country, zip }).success
    expect(zip('DE', '1000')).toBe(false)
    expect(zip('DE', '1011A')).toBe(false)
    expect(zip('DE', '10115')).toBe(true)
    expect(zip('AT', '1010')).toBe(true)
    expect(zip(' de ', '1010')).toBe(false)
    const delivery = { firstName: 'A', lastName: 'B', street: 'S 1', city: 'X', country: 'de' }
    expect(deliveryAddressSchema.safeParse({ ...delivery, zip: '1000' }).success).toBe(false)
  })
})

describe('emailDomainTypo', () => {
  it.each([
    ['ivan@gmail.comi', 'gmail.com'],
    ['a@gmail.con', 'gmail.com'],
    ['a@gmial.com', 'gmail.com'],
    ['a@gmx.dee', 'gmx.de'],
    ['a@wbe.de', 'web.de'],
    ['A@GMAIL.COMI ', 'gmail.com'],
  ])('flags %s as a typo of %s', (email, domain) => {
    expect(emailDomainTypo(email)).toBe(domain)
  })

  it.each([
    'a@gmail.com',
    'a@mail.com',
    'a@email.com',
    'a@yahoo.se',
    'a@live.dk',
    'a@firma.hr',
    'a@t-com.hr',
    'nope',
  ])('accepts %s', (email) => expect(emailDomainTypo(email)).toBeUndefined())

  it('makes checkout and the admin email fix reject the typo', () => {
    expect(addressSchema.safeParse({ ...validAddress, email: 'ivan@gmail.comi' }).success).toBe(
      false,
    )
    expect(orderUpdateSchema.safeParse({ email: 'ivan@gmail.comi' }).success).toBe(false)
    expect(orderUpdateSchema.parse({ email: ' ivan@gmail.com ' })).toEqual({
      email: 'ivan@gmail.com',
    })
  })
})

describe('checkoutSchema', () => {
  const item = { productId: 'prod_1', quantity: 1, colorSelection: { zone_1_main: 'col_1' } }

  it('accepts a valid checkout', () => {
    const result = checkoutSchema.safeParse({
      items: [item],
      address: validAddress,
      paymentMethod: 'stripe',
    })
    expect(result.success).toBe(true)
    if (result.success) expect(result.data.locale).toBe('de')
  })

  it('accepts an optional consent snapshot and rejects malformed ones', () => {
    const base = { items: [item], address: validAddress, paymentMethod: 'stripe' as const }
    const withConsent = checkoutSchema.safeParse({
      ...base,
      consent: { statistics: true, marketing: false },
    })
    expect(withConsent.success).toBe(true)
    if (withConsent.success) {
      expect(withConsent.data.consent).toEqual({ statistics: true, marketing: false })
    }
    // Missing consent stays valid (older clients) and simply stays undefined.
    const withoutConsent = checkoutSchema.safeParse(base)
    expect(withoutConsent.success).toBe(true)
    if (withoutConsent.success) expect(withoutConsent.data.consent).toBeUndefined()
    expect(
      checkoutSchema.safeParse({ ...base, consent: { statistics: 'yes', marketing: false } })
        .success,
    ).toBe(false)
  })

  it('rejects delivery countries we do not ship to', () => {
    const base = { items: [item], paymentMethod: 'stripe' }
    expect(
      checkoutSchema.safeParse({ ...base, address: { ...validAddress, country: 'IS' } }).success,
    ).toBe(true)
    for (const country of ['JP', 'US', ' us ']) {
      expect(
        checkoutSchema.safeParse({ ...base, address: { ...validAddress, country } }).success,
      ).toBe(false)
    }
  })

  it('rejects empty carts, bad payment methods and bad zone slots', () => {
    expect(
      checkoutSchema.safeParse({ items: [], address: validAddress, paymentMethod: 'stripe' })
        .success,
    ).toBe(false)
    expect(
      checkoutSchema.safeParse({ items: [item], address: validAddress, paymentMethod: 'paypal' })
        .success,
    ).toBe(false)
    expect(
      checkoutSchema.safeParse({
        items: [{ ...item, colorSelection: { zone_9_bogus: 'col_1' } }],
        address: validAddress,
        paymentMethod: 'bitcoin',
      }).success,
    ).toBe(false)
  })

  it('trims personalisation, drops empty ones and rejects odd characters or long names', () => {
    const parse = (personalization: string) =>
      checkoutSchema.safeParse({
        items: [{ ...item, personalization }],
        address: validAddress,
        paymentMethod: 'stripe',
      })
    const ok = parse("  Jörg O'Neil-Ünal & Co. 2  ")
    expect(ok.success && ok.data.items[0]?.personalization).toBe("Jörg O'Neil-Ünal & Co. 2")
    const blank = parse('   ')
    expect(blank.success && blank.data.items[0]?.personalization).toBeUndefined()
    expect(parse('<script>').success).toBe(false)
    expect(parse('x'.repeat(25)).success).toBe(false)
  })

  it('trims lettering, drops empty ones and rejects odd characters or long text', () => {
    const parse = (labelText: string) =>
      checkoutSchema.safeParse({
        items: [{ ...item, labelText }],
        address: validAddress,
        paymentMethod: 'stripe',
      })
    const ok = parse('  .45 ACP  ')
    expect(ok.success && ok.data.items[0]?.labelText).toBe('.45 ACP')
    const blank = parse('   ')
    expect(blank.success && blank.data.items[0]?.labelText).toBeUndefined()
    expect(parse('<b>').success).toBe(false)
    expect(parse('x'.repeat(16)).success).toBe(true)
    expect(parse('x'.repeat(17)).success).toBe(false)
  })
})

describe('checkoutIdempotencyKeySchema', () => {
  it('accepts stable URL-safe retry keys and rejects missing/unsafe values', () => {
    expect(checkoutIdempotencyKeySchema.safeParse('e2e-1234567890_abcd').success).toBe(true)
    expect(checkoutIdempotencyKeySchema.safeParse(undefined).success).toBe(false)
    expect(checkoutIdempotencyKeySchema.safeParse('short').success).toBe(false)
    expect(checkoutIdempotencyKeySchema.safeParse('contains spaces 123456').success).toBe(false)
  })
})

describe('uploadRequestSchema', () => {
  it('accepts a valid request and defaults quantity', () => {
    const result = uploadRequestSchema.safeParse({
      name: 'Max',
      email: 'max@example.com',
      description: 'Bitte in PETG drucken, Schichthöhe 0.2mm.',
      acceptsUploadTerms: true,
      uploadTermsVersion: UPLOAD_TERMS_VERSION,
    })
    expect(result.success).toBe(true)
    if (result.success) expect(result.data.quantity).toBe(1)
  })

  it('rejects too-short descriptions', () => {
    expect(
      uploadRequestSchema.safeParse({ name: 'M', email: 'max@example.com', description: 'kurz' })
        .success,
    ).toBe(false)
  })

  it('requires acceptance of the current upload terms version', () => {
    const valid = {
      name: 'Max',
      email: 'max@example.com',
      description: 'Bitte in PETG drucken, Schichthöhe 0.2mm.',
      acceptsUploadTerms: true,
      uploadTermsVersion: UPLOAD_TERMS_VERSION,
    }
    expect(uploadRequestSchema.safeParse({ ...valid, acceptsUploadTerms: false }).success).toBe(
      false,
    )
    expect(uploadRequestSchema.safeParse({ ...valid, uploadTermsVersion: 'old' }).success).toBe(
      false,
    )
  })
})

describe('uploadedFileMetaSchema', () => {
  it('accepts stl/3mf up to 50 MB', () => {
    expect(
      uploadedFileMetaSchema.safeParse({ filename: 'part.3mf', sizeBytes: 52_428_800 }).success,
    ).toBe(true)
  })

  it('rejects wrong types and oversize files', () => {
    expect(uploadedFileMetaSchema.safeParse({ filename: 'part.obj', sizeBytes: 100 }).success).toBe(
      false,
    )
    expect(
      uploadedFileMetaSchema.safeParse({ filename: 'part.stl', sizeBytes: 52_428_801 }).success,
    ).toBe(false)
  })
})

describe('quoteCreateSchema', () => {
  it('requires a positive price', () => {
    expect(quoteCreateSchema.safeParse({ quoteRequestId: 'qr_1', priceCents: 0 }).success).toBe(
      false,
    )
    const result = quoteCreateSchema.safeParse({ quoteRequestId: 'qr_1', priceCents: 4999 })
    expect(result.success).toBe(true)
    if (result.success) expect(result.data.validDays).toBe(14)
  })
})

describe('productCreateSchema', () => {
  it('enforces kebab-case slugs and max 4 color slots', () => {
    const base = {
      priceCents: 1999,
      translations: [{ locale: 'de', name: 'Vase', description: 'Eine Vase' }],
      colorSlots: [],
    }
    expect(productCreateSchema.safeParse({ ...base, slug: 'spiral-vase' }).success).toBe(true)
    expect(productCreateSchema.safeParse({ ...base, slug: 'Spiral Vase' }).success).toBe(false)
    expect(
      productCreateSchema.safeParse({
        ...base,
        slug: 'vase',
        colorSlots: [
          { slot: 'zone_1_main', label: 'a' },
          { slot: 'zone_2_accent', label: 'b' },
          { slot: 'zone_3_detail', label: 'c' },
          { slot: 'zone_4_text', label: 'd' },
          { slot: 'zone_1_main', label: 'e' },
        ],
      }).success,
    ).toBe(false)
  })
})

describe('colorCreateSchema', () => {
  it('validates hex colors', () => {
    const base = { name: 'Brand Green', material: 'PLA', manufacturer: 'Bambu Lab' }
    expect(colorCreateSchema.safeParse({ ...base, hex: '#31a871' }).success).toBe(true)
    expect(colorCreateSchema.safeParse({ ...base, hex: '31a871' }).success).toBe(false)
    expect(colorCreateSchema.safeParse({ ...base, hex: '#31a87' }).success).toBe(false)
  })
})

describe('consentLogSchema', () => {
  it('requires necessary=true', () => {
    expect(
      consentLogSchema.safeParse({
        categories: { necessary: true, statistics: false, marketing: false },
        version: '1.0',
      }).success,
    ).toBe(true)
    expect(
      consentLogSchema.safeParse({
        categories: { necessary: false, statistics: false, marketing: false },
        version: '1.0',
      }).success,
    ).toBe(false)
  })
})

describe('loginSchema', () => {
  it('requires a minimum password length', () => {
    expect(loginSchema.safeParse({ email: 'a@b.co', password: 'short' }).success).toBe(false)
    expect(loginSchema.safeParse({ email: 'a@b.co', password: 'long-enough-pw' }).success).toBe(
      true,
    )
  })
})

describe('product caliber fields', () => {
  it('accepts capacity 50/100, a kebab-case familyKey and caliber slugs', () => {
    const parsed = productUpdateSchema.parse({
      capacity: 100,
      familyKey: '9mm-luger',
      caliberSlugs: ['9mm-luger'],
    })
    expect(parsed).toEqual({ capacity: 100, familyKey: '9mm-luger', caliberSlugs: ['9mm-luger'] })
    expect(productUpdateSchema.safeParse({ capacity: null, familyKey: null }).success).toBe(true)
  })

  it('rejects other capacities and malformed slugs', () => {
    expect(productUpdateSchema.safeParse({ capacity: 75 }).success).toBe(false)
    expect(productUpdateSchema.safeParse({ familyKey: '9mm Luger' }).success).toBe(false)
    expect(productUpdateSchema.safeParse({ caliberSlugs: ['.308 Win'] }).success).toBe(false)
  })
})

describe('caliberCreateSchema', () => {
  it('accepts a caliber and defaults sortOrder', () => {
    expect(caliberCreateSchema.parse({ slug: '22-lr', name: '.22 lfB', group: 'RIMFIRE' })).toEqual(
      { slug: '22-lr', name: '.22 lfB', group: 'RIMFIRE', sortOrder: 0 },
    )
  })

  it('rejects unknown groups and empty names', () => {
    expect(
      caliberCreateSchema.safeParse({ slug: '12-70', name: '12/70', group: 'SHOTGUN' }).success,
    ).toBe(false)
    expect(caliberCreateSchema.safeParse({ slug: 'x', name: ' ', group: 'RIFLE' }).success).toBe(
      false,
    )
  })
})
