import { mkdirSync } from 'node:fs'
import { unlink } from 'node:fs/promises'
import path from 'node:path'
import { MAX_PRODUCT_IMAGES } from '@print-shop/types'
import { getFileExtension } from '@print-shop/utils'
import { productCreateSchema, productUpdateSchema } from '@print-shop/validators'
import { Prisma } from '@prisma/client'
import { Router } from 'express'
import multer from 'multer'
import { z } from 'zod'
import { env } from '../../env.js'
import { audit } from '../../lib/audit.js'
import {
  cleanupUploadedFiles,
  createImageUpload,
  validateUploadedImages,
} from '../../lib/image-upload.js'
import { prisma } from '../../lib/prisma.js'
import { randomToken } from '../../lib/tokens.js'
import { requirePermission } from '../../middleware/auth.js'
import { badRequest, notFound } from '../../middleware/error.js'
import {
  loadDefaultColors,
  lockDefaultColors,
  withDefaultColors,
} from '../../services/default-colors.js'

export const adminProductsRouter = Router()

const include = {
  translations: true,
  assets: { orderBy: { sortOrder: 'asc' as const } },
  colorSlots: true,
  calibers: { orderBy: { sortOrder: 'asc' as const } },
}
// internalNote is globally omitted (lib/prisma.ts); admin detail/write responses opt back in.
const withNote = { internalNote: false } as const

/** Resolve caliber slugs to ids; unknown slugs are a 400, not a silent drop. */
async function caliberIdsForSlugs(slugs: string[]): Promise<{ id: string }[]> {
  const unique = [...new Set(slugs)]
  const calibers = await prisma.caliber.findMany({
    where: { slug: { in: unique } },
    select: { id: true, slug: true },
  })
  const known = new Set(calibers.map((caliber) => caliber.slug))
  const unknown = unique.filter((slug) => !known.has(slug))
  if (unknown.length > 0) throw badRequest(`Unknown caliber: ${unknown.join(', ')}`)
  return calibers.map(({ id }) => ({ id }))
}

const modelsDir = path.resolve(env.UPLOAD_DIR, 'models')
mkdirSync(modelsDir, { recursive: true })

const modelUpload = multer({
  storage: multer.diskStorage({
    destination: modelsDir,
    filename: (req, _file, cb) => {
      cb(null, `${String(req.params.id)}_${randomToken(6)}.glb`)
    },
  }),
  limits: { fileSize: env.UPLOAD_MAX_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    const extension = getFileExtension(file.originalname)
    if (extension !== '.glb') {
      cb(badRequest(`File type not allowed: ${extension || '(none)'} — only .glb`))
      return
    }
    cb(null, true)
  },
})

const productImagesDir = path.resolve(env.UPLOAD_DIR, 'products')
const productImageUpload = createImageUpload('products', {
  maxFiles: MAX_PRODUCT_IMAGES,
  maxBytes: 10 * 1024 * 1024,
})

function productImageFilePath(url: string): string | null {
  const [cleanUrl = ''] = url.split('?')
  if (!cleanUrl.startsWith('/api/product-images/')) return null
  return path.join(productImagesDir, path.basename(cleanUrl))
}

/** Best-effort delete: an already-missing file is fine, anything else means storage trouble. */
const unlinkQuietly = (filePath: string) =>
  unlink(filePath).catch((err: NodeJS.ErrnoException) => {
    if (err.code !== 'ENOENT') console.warn(`[storage] could not delete ${filePath}:`, err)
  })

async function unlinkProductImage(url: string): Promise<void> {
  const filePath = productImageFilePath(url)
  if (filePath) await unlinkQuietly(filePath)
}

function productDisplayName(product: {
  slug: string
  translations: { locale: string; name: string }[]
}): string {
  return (
    product.translations.find((translation) => translation.locale === 'de')?.name ??
    product.translations[0]?.name ??
    product.slug
  )
}

adminProductsRouter.get('/', requirePermission('products:read'), async (_req, res, next) => {
  try {
    const products = await prisma.product.findMany({ include, orderBy: { createdAt: 'asc' } })
    res.json({ products })
  } catch (err) {
    next(err)
  }
})

adminProductsRouter.get('/:id', requirePermission('products:read'), async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: String(req.params.id) },
      include,
      omit: withNote,
    })
    if (!product) throw notFound('Product not found')
    res.json({ product })
  } catch (err) {
    next(err)
  }
})

adminProductsRouter.post('/', requirePermission('products:write'), async (req, res, next) => {
  try {
    const input = productCreateSchema.parse(req.body)
    const caliberIds = input.caliberSlugs ? await caliberIdsForSlugs(input.caliberSlugs) : []
    // Under the defaults lock, so a concurrent default-color save can't miss this product's slots.
    const product = await prisma.$transaction(async (tx) => {
      await lockDefaultColors(tx)
      return tx.product.create({
        data: {
          slug: input.slug,
          priceCents: input.priceCents,
          active: input.active,
          capacity: input.capacity ?? null,
          familyKey: input.familyKey ?? null,
          internalNote: input.internalNote || null,
          calibers: { connect: caliberIds },
          translations: { create: input.translations },
          colorSlots: { create: withDefaultColors(input.colorSlots, await loadDefaultColors(tx)) },
        },
        include,
        omit: withNote,
      })
    })
    await audit(req, 'product.create', { type: 'product', id: product.id }, { slug: input.slug })
    res.status(201).json({ product })
  } catch (err) {
    next(err)
  }
})

adminProductsRouter.patch('/:id', requirePermission('products:write'), async (req, res, next) => {
  try {
    const input = productUpdateSchema.parse(req.body)
    const existing = await prisma.product.findUnique({ where: { id: String(req.params.id) } })
    if (!existing) throw notFound('Product not found')
    const caliberIds = input.caliberSlugs ? await caliberIdsForSlugs(input.caliberSlugs) : undefined
    const product = await prisma.$transaction(async (tx) => {
      if (input.translations) {
        await tx.productTranslation.deleteMany({ where: { productId: existing.id } })
        await tx.productTranslation.createMany({
          data: input.translations.map((t) => ({ ...t, productId: existing.id })),
        })
      }
      if (input.colorSlots) {
        await tx.productColorSlot.deleteMany({ where: { productId: existing.id } })
        await tx.productColorSlot.createMany({
          data: input.colorSlots.map((s) => ({ ...s, productId: existing.id })),
        })
      }
      return tx.product.update({
        where: { id: existing.id },
        data: {
          slug: input.slug,
          priceCents: input.priceCents,
          active: input.active,
          capacity: input.capacity,
          familyKey: input.familyKey,
          internalNote: input.internalNote === undefined ? undefined : input.internalNote || null,
          calibers: caliberIds ? { set: caliberIds } : undefined,
        },
        include,
        omit: withNote,
      })
    })
    await audit(req, 'product.update', { type: 'product', id: product.id }, input)
    res.json({ product })
  } catch (err) {
    next(err)
  }
})

const assetSchema = z.object({
  type: z.enum(['image', 'glb_preview', 'production_file']),
  url: z.string().min(1).max(500),
  alt: z.string().max(200).nullable().optional(),
  sortOrder: z.number().int().default(0),
})

const assetUpdateSchema = z.object({
  alt: z.string().max(200).nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
})

const imageOrderSchema = z.object({
  assetIds: z.array(z.string().min(1)).min(1).max(MAX_PRODUCT_IMAGES),
})

adminProductsRouter.post(
  '/:id/assets',
  requirePermission('assets:write'),
  async (req, res, next) => {
    try {
      const input = assetSchema.parse(req.body)
      const product = await prisma.product.findUnique({ where: { id: String(req.params.id) } })
      if (!product) throw notFound('Product not found')
      const asset = await prisma.productAsset.create({
        data: { ...input, productId: product.id },
      })
      await audit(req, 'product.asset.create', { type: 'product', id: product.id }, input)
      res.status(201).json({ asset })
    } catch (err) {
      next(err)
    }
  },
)

adminProductsRouter.patch(
  '/:id/assets/:assetId',
  requirePermission('assets:write'),
  async (req, res, next) => {
    try {
      const input = assetUpdateSchema.parse(req.body)
      const asset = await prisma.productAsset.findFirst({
        where: { id: String(req.params.assetId), productId: String(req.params.id) },
      })
      if (!asset) throw notFound('Asset not found')
      const updated = await prisma.productAsset.update({
        where: { id: asset.id },
        data: {
          alt: input.alt === undefined ? undefined : input.alt?.trim() || null,
          sortOrder: input.sortOrder,
        },
      })
      await audit(
        req,
        'product.asset.update',
        { type: 'product', id: asset.productId },
        { assetId: asset.id, alt: updated.alt, sortOrder: updated.sortOrder },
      )
      res.json({ asset: updated })
    } catch (err) {
      next(err)
    }
  },
)

adminProductsRouter.patch(
  '/:id/images/order',
  requirePermission('assets:write'),
  async (req, res, next) => {
    try {
      const input = imageOrderSchema.parse(req.body)
      const productId = String(req.params.id)
      const assets = await prisma.productAsset.findMany({
        where: { productId, type: 'image' },
        orderBy: { sortOrder: 'asc' },
      })
      if (assets.length !== input.assetIds.length)
        throw badRequest('Image order does not match product images')
      if (new Set(input.assetIds).size !== input.assetIds.length) {
        throw badRequest('Image order contains duplicate assets')
      }
      const knownIds = new Set(assets.map((asset) => asset.id))
      if (input.assetIds.some((id) => !knownIds.has(id)))
        throw badRequest('Image order contains unknown assets')

      const reordered = await prisma.$transaction(
        input.assetIds.map((assetId, index) =>
          prisma.productAsset.update({
            where: { id: assetId },
            data: { sortOrder: index + 1 },
          }),
        ),
      )
      await audit(
        req,
        'product.images.reorder',
        { type: 'product', id: productId },
        { assetIds: input.assetIds },
      )
      res.json({ assets: reordered })
    } catch (err) {
      next(err)
    }
  },
)

adminProductsRouter.post(
  '/:id/model',
  requirePermission('assets:write'),
  modelUpload.single('file'),
  async (req, res, next) => {
    try {
      const file = req.file
      if (!file) throw badRequest('A .glb file is required (field "file")')
      const product = await prisma.product.findUnique({
        where: { id: String(req.params.id) },
        include: { assets: { where: { type: 'glb_preview' } } },
      })
      if (!product) {
        await unlinkQuietly(file.path)
        throw notFound('Product not found')
      }
      // one glb_preview per product: replace the asset, unlink previously uploaded files
      for (const old of product.assets) {
        if (old.url.startsWith('/api/models/')) {
          await unlinkQuietly(path.join(modelsDir, path.basename(old.url)))
        }
      }
      const [, asset] = await prisma.$transaction([
        prisma.productAsset.deleteMany({ where: { productId: product.id, type: 'glb_preview' } }),
        prisma.productAsset.create({
          data: {
            productId: product.id,
            type: 'glb_preview',
            url: `/api/models/${file.filename}`,
            sortOrder: 0,
          },
        }),
      ])
      await audit(
        req,
        'product.model.upload',
        { type: 'product', id: product.id },
        { filename: file.filename, sizeBytes: file.size },
      )
      res.status(201).json({ asset })
    } catch (err) {
      next(err)
    }
  },
)

// Upload 1–4 product photos. Stored privately in UPLOAD_DIR/products and served
// publicly (product photos are public) via GET /api/product-images/:filename.
adminProductsRouter.post(
  '/:id/images',
  requirePermission('assets:write'),
  productImageUpload.array('files', MAX_PRODUCT_IMAGES),
  async (req, res, next) => {
    const files = (req.files as Express.Multer.File[] | undefined) ?? []
    try {
      if (files.length === 0) {
        throw badRequest('At least one image file is required (field "files")')
      }
      // reject anything whose bytes are not a real JPEG/PNG/WebP (cleans up on failure)
      await validateUploadedImages(files)
      const product = await prisma.product.findUnique({
        where: { id: String(req.params.id) },
        include: { translations: true },
      })
      if (!product) {
        throw notFound('Product not found')
      }
      const altBase = productDisplayName(product)
      // Re-read the image count, enforce the cap, and derive sortOrder inside a
      // Serializable transaction so concurrent uploads can't both pass the cap or
      // assign duplicate sortOrder values (conflicting txns fail rather than racing).
      const assets = await prisma.$transaction(
        async (tx) => {
          const existing = await tx.productAsset.findMany({
            where: { productId: product.id, type: 'image' },
            orderBy: { sortOrder: 'asc' },
          })
          if (existing.length + files.length > MAX_PRODUCT_IMAGES) {
            throw badRequest(
              `Max ${MAX_PRODUCT_IMAGES} photos per product (already ${existing.length})`,
            )
          }
          const maxSort = existing.reduce((max, a) => Math.max(max, a.sortOrder), 0)
          return Promise.all(
            files.map((file, i) =>
              tx.productAsset.create({
                data: {
                  productId: product.id,
                  type: 'image',
                  url: `/api/product-images/${file.filename}`,
                  alt: `${altBase} Bild ${maxSort + i + 1}`,
                  sortOrder: maxSort + i + 1,
                },
              }),
            ),
          )
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      )
      await audit(
        req,
        'product.images.upload',
        { type: 'product', id: product.id },
        { count: assets.length },
      )
      res.status(201).json({ assets })
    } catch (err) {
      // Remove any multer-saved uploads on any failure (validation, not-found, cap, DB write).
      await cleanupUploadedFiles(files)
      next(err)
    }
  },
)

// Delete a single asset (used for product photos; unlinks the uploaded file).
adminProductsRouter.delete(
  '/:id/assets/:assetId',
  requirePermission('assets:write'),
  async (req, res, next) => {
    try {
      const asset = await prisma.productAsset.findFirst({
        where: { id: String(req.params.assetId), productId: String(req.params.id), type: 'image' },
      })
      if (!asset) throw notFound('Asset not found')
      await unlinkProductImage(asset.url)
      await prisma.productAsset.delete({ where: { id: asset.id } })
      await audit(
        req,
        'product.asset.delete',
        { type: 'product', id: asset.productId },
        { assetId: asset.id, assetType: asset.type },
      )
      res.json({ ok: true })
    } catch (err) {
      next(err)
    }
  },
)

adminProductsRouter.delete('/:id', requirePermission('products:write'), async (req, res, next) => {
  try {
    const existing = await prisma.product.findUnique({
      where: { id: String(req.params.id) },
      include: { assets: { where: { type: 'image' } } },
    })
    if (!existing) throw notFound('Product not found')
    const imageUrls = existing.assets.map((asset) => asset.url)
    // CartItem.product has a Restrict FK — clear ephemeral cart lines first
    await prisma.$transaction([
      prisma.cartItem.deleteMany({ where: { productId: existing.id } }),
      prisma.product.delete({ where: { id: existing.id } }),
    ])
    await Promise.allSettled(imageUrls.map((url) => unlinkProductImage(url)))
    await audit(
      req,
      'product.delete',
      { type: 'product', id: existing.id },
      { slug: existing.slug },
    )
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})
