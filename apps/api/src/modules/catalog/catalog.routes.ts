import type { Express } from 'express';
import { z } from 'zod';

import type { Auth } from '../../lib/auth';
import { HttpError } from '../../lib/http-error';
import { makeRequirePermission } from '../../middleware/require-permission';
import {
  createBrand,
  createCategory,
  deleteCategory,
  getPublicProductBySlug,
  listBrands,
  listCategories,
  listPublicProducts,
  updateBrand,
  updateCategory,
} from './catalog.service';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/);
const positiveInt = z.coerce.number().int().positive();
const slug = z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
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
}
