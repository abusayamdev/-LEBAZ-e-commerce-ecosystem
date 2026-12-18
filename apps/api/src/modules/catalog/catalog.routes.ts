import type { Express } from 'express';
import { z } from 'zod';

import type { Auth } from '../../lib/auth';
import { HttpError } from '../../lib/http-error';
import { makeRequirePermission } from '../../middleware/require-permission';
import { getRequestId } from '../../middleware/request-id';
import { type AuthenticatedRequest } from '../identity/identity.service';
import {
  createBrand,
  createCategory,
  createProduct,
  createVariant,
  deleteCategory,
  archiveProduct,
  getAdminProductById,
  getPublicProductBySlug,
  listAdminProducts,
  listBrands,
  listCategories,
  listPublicProducts,
  updateBrand,
  updateCategory,
  updateProduct,
  updateVariant,
  publishProduct,
} from './catalog.service';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/);
const positiveInt = z.coerce.number().int().positive();
const slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const pageQuery = {
  page: positiveInt.optional(),
  pageSize: positiveInt.max(100).optional(),
};
const categoryCreateSchema = z.strictObject({
  parentId: objectId.optional(),
  nameBn: z.string().trim().min(1).max(150),
  nameEn: z.string().trim().max(150).optional(),
  slug,
  imageUrl: z.url().optional(),
  sortOrder: z.number().int().min(0).optional(),
  isPublished: z.boolean().optional(),
});
const categoryUpdateSchema = categoryCreateSchema
  .partial()
  .extend({ parentId: objectId.nullable().optional() })
  .refine((body) => Object.keys(body).length > 0, 'At least one field is required');
const brandCreateSchema = z.strictObject({
  nameBn: z.string().trim().min(1).max(150),
  nameEn: z.string().trim().max(150).optional(),
  slug,
  logoUrl: z.url().optional(),
  websiteUrl: z.url().optional(),
  sortOrder: z.number().int().min(0).optional(),
});
const brandUpdateSchema = brandCreateSchema
  .partial()
  .extend({ status: z.enum(['active', 'archived']).optional() })
  .refine((body) => Object.keys(body).length > 0, 'At least one field is required');
const listQuerySchema = z.strictObject(pageQuery);
const imageSchema = z.strictObject({
  url: z.url(),
  altBn: z.string().max(300).optional(),
  altEn: z.string().max(300).optional(),
  sortOrder: z.number().int().min(0).optional(),
});
const sizeChartSchema = z.strictObject({
  unit: z.enum(['cm', 'inch']),
  rows: z.array(
    z.strictObject({
      sizeCode: z.string().trim().min(1).max(40),
      labelBn: z.string().trim().min(1).max(100),
      labelEn: z.string().trim().max(100).optional(),
      valueBn: z.string().trim().min(1).max(100),
      valueEn: z.string().trim().max(100).optional(),
    }),
  ),
});
const productCreateSchema = z.strictObject({
  categoryId: objectId,
  brandId: objectId.nullable().optional(),
  slug,
  nameBn: z.string().trim().min(1).max(200),
  nameEn: z.string().trim().max(200).optional(),
  shortDescBn: z.string().trim().min(1).max(500),
  shortDescEn: z.string().trim().max(500).optional(),
  longDescBn: z.string().max(10000).optional(),
  longDescEn: z.string().max(10000).optional(),
  fabricBn: z.string().max(500).optional(),
  fabricEn: z.string().max(500).optional(),
  careBn: z.string().max(1000).optional(),
  careEn: z.string().max(1000).optional(),
  images: z.array(imageSchema).optional(),
  sizeChart: sizeChartSchema.optional(),
  tags: z.array(z.string().trim().min(1).max(80)).optional(),
  seoTitleBn: z.string().max(200).optional(),
  seoTitleEn: z.string().max(200).optional(),
  seoDescriptionBn: z.string().max(500).optional(),
  seoDescriptionEn: z.string().max(500).optional(),
});
const productUpdateSchema = productCreateSchema
  .omit({ categoryId: true, slug: true })
  .partial()
  .extend({ categoryId: objectId.optional(), slug: slug.optional() })
  .refine((body) => Object.keys(body).length > 0, 'At least one field is required');
const variantCreateSchema = z.strictObject({
  sku: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9][A-Za-z0-9-]{2,63}$/),
  size: z.string().trim().min(1).max(80),
  sizeCode: z.string().trim().min(1).max(40),
  colourBn: z.string().trim().min(1).max(100),
  colourEn: z.string().trim().max(100).optional(),
  colourKey: z.string().trim().min(1).max(100),
  colourCode: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .optional(),
  pricePoisha: z.number().int().positive(),
  compareAtPoisha: z.number().int().nonnegative().optional(),
  barcode: z.string().trim().min(1).max(100).optional(),
  status: z.enum(['active', 'inactive']).optional(),
  images: z.array(imageSchema).optional(),
});
const variantUpdateSchema = variantCreateSchema
  .omit({ sku: true, size: true, colourBn: true, pricePoisha: true })
  .partial()
  .extend({
    size: z.string().trim().min(1).max(80).optional(),
    sizeCode: z.string().trim().min(1).max(40).optional(),
    colourBn: z.string().trim().min(1).max(100).optional(),
    pricePoisha: z.number().int().positive().optional(),
    compareAtPoisha: z.number().int().nonnegative().nullable().optional(),
    barcode: z.string().trim().min(1).max(100).nullable().optional(),
  })
  .refine((body) => Object.keys(body).length > 0, 'At least one field is required');

/** Catalogue public reads and permission-gated category/brand management. */
export function registerCatalogRoutes(app: Express, auth: Auth): void {
  const requireCatalogRead = makeRequirePermission(auth, 'catalog:read');
  const requireCatalogManage = makeRequirePermission(auth, 'catalog:manage');

  app.get('/catalog/categories', async (_req, res, next) => {
    try {
      const categories = await listCategories(true);
      res.json({ categories: categories.items });
    } catch (err) {
      next(err);
    }
  });

  app.get('/catalog/brands', async (_req, res, next) => {
    try {
      const brands = await listBrands(true);
      res.json({ brands: brands.items });
    } catch (err) {
      next(err);
    }
  });

  app.get('/catalog/products', async (req, res, next) => {
    try {
      const parsed = z
        .strictObject({
          categoryId: objectId.optional(),
          brandId: objectId.optional(),
          search: z.string().trim().max(100).optional(),
          page: positiveInt.optional(),
          pageSize: positiveInt.max(100).optional(),
        })
        .safeParse(req.query);
      if (!parsed.success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid catalogue query');
      }
      res.json(await listPublicProducts(parsed.data));
    } catch (err) {
      next(err);
    }
  });

  app.get('/catalog/products/:slug', async (req, res, next) => {
    try {
      res.json({ product: await getPublicProductBySlug(req.params.slug) });
    } catch (err) {
      next(err);
    }
  });

  app.get('/admin/catalog/products', requireCatalogRead, async (req, res, next) => {
    try {
      const query = z
        .strictObject({
          status: z.enum(['draft', 'published', 'archived']).optional(),
          search: z.string().trim().max(100).optional(),
          page: positiveInt.optional(),
          pageSize: positiveInt.max(100).optional(),
        })
        .safeParse(req.query);
      if (!query.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid product query');
      res.json(await listAdminProducts(query.data));
    } catch (err) {
      next(err);
    }
  });

  app.get('/admin/catalog/products/:id', requireCatalogRead, async (req, res, next) => {
    try {
      if (!objectId.safeParse(req.params.id).success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid product id');
      }
      res.json({ product: await getAdminProductById(req.params.id) });
    } catch (err) {
      next(err);
    }
  });

  app.get('/admin/catalog/categories', requireCatalogRead, async (req, res, next) => {
    try {
      const query = listQuerySchema.safeParse(req.query);
      if (!query.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid pagination query');
      res.json(await listCategories(false, query.data.page, query.data.pageSize));
    } catch (err) {
      next(err);
    }
  });

  app.post('/admin/catalog/categories', requireCatalogManage, async (req, res, next) => {
    try {
      const input = categoryCreateSchema.safeParse(req.body);
      if (!input.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid category payload');
      res.status(201).json({ category: await createCategory(input.data) });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/admin/catalog/categories/:id', requireCatalogManage, async (req, res, next) => {
    try {
      if (!objectId.safeParse(req.params.id).success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid category id');
      }
      const input = categoryUpdateSchema.safeParse(req.body);
      if (!input.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid category payload');
      res.json({ category: await updateCategory(req.params.id, input.data) });
    } catch (err) {
      next(err);
    }
  });

  app.delete('/admin/catalog/categories/:id', requireCatalogManage, async (req, res, next) => {
    try {
      if (!objectId.safeParse(req.params.id).success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid category id');
      }
      await deleteCategory(req.params.id);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  app.get('/admin/catalog/brands', requireCatalogRead, async (req, res, next) => {
    try {
      const query = listQuerySchema.safeParse(req.query);
      if (!query.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid pagination query');
      res.json(await listBrands(false, query.data.page, query.data.pageSize));
    } catch (err) {
      next(err);
    }
  });

  app.post('/admin/catalog/brands', requireCatalogManage, async (req, res, next) => {
    try {
      const input = brandCreateSchema.safeParse(req.body);
      if (!input.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid brand payload');
      res.status(201).json({ brand: await createBrand(input.data) });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/admin/catalog/brands/:id', requireCatalogManage, async (req, res, next) => {
    try {
      if (!objectId.safeParse(req.params.id).success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid brand id');
      }
      const input = brandUpdateSchema.safeParse(req.body);
      if (!input.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid brand payload');
      res.json({ brand: await updateBrand(req.params.id, input.data) });
    } catch (err) {
      next(err);
    }
  });

  app.post('/admin/catalog/products', requireCatalogManage, async (req, res, next) => {
    try {
      const input = productCreateSchema.safeParse(req.body);
      if (!input.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid product payload');
      res.status(201).json({ product: await createProduct(input.data) });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/admin/catalog/products/:id', requireCatalogManage, async (req, res, next) => {
    try {
      if (!objectId.safeParse(req.params.id).success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid product id');
      }
      const input = productUpdateSchema.safeParse(req.body);
      if (!input.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid product payload');
      res.json({ product: await updateProduct(req.params.id, input.data) });
    } catch (err) {
      next(err);
    }
  });

  app.post('/admin/catalog/products/:id/publish', requireCatalogManage, async (req, res, next) => {
    try {
      if (!objectId.safeParse(req.params.id).success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid product id');
      }
      res.json({ product: await publishProduct(req.params.id) });
    } catch (err) {
      next(err);
    }
  });

  app.post('/admin/catalog/products/:id/archive', requireCatalogManage, async (req, res, next) => {
    try {
      if (!objectId.safeParse(req.params.id).success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid product id');
      }
      res.json({ product: await archiveProduct(req.params.id) });
    } catch (err) {
      next(err);
    }
  });

  app.post(
    '/admin/catalog/products/:productId/variants',
    requireCatalogManage,
    async (req, res, next) => {
      try {
        if (!objectId.safeParse(req.params.productId).success) {
          throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid product id');
        }
        const input = variantCreateSchema.safeParse(req.body);
        if (!input.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid variant payload');
        if (
          input.data.compareAtPoisha !== undefined &&
          input.data.compareAtPoisha < input.data.pricePoisha
        ) {
          throw new HttpError(422, 'VALIDATION_ERROR', 'compareAtPoisha must be >= pricePoisha');
        }
        const user = (req as AuthenticatedRequest).user;
        if (!user) throw new HttpError(401, 'UNAUTHORIZED', 'Authentication required');
        res.status(201).json({
          variant: await createVariant(
            { ...input.data, productId: req.params.productId },
            { actorUserId: user.id, requestId: getRequestId(res) },
          ),
        });
      } catch (err) {
        next(err);
      }
    },
  );

  app.patch('/admin/catalog/variants/:id', requireCatalogManage, async (req, res, next) => {
    try {
      if (!objectId.safeParse(req.params.id).success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid variant id');
      }
      const input = variantUpdateSchema.safeParse(req.body);
      if (!input.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid variant payload');
      const user = (req as AuthenticatedRequest).user;
      if (!user) throw new HttpError(401, 'UNAUTHORIZED', 'Authentication required');
      res.json({
        variant: await updateVariant(req.params.id, input.data, {
          actorUserId: user.id,
          requestId: getRequestId(res),
        }),
      });
    } catch (err) {
      next(err);
    }
  });
}
