import type { Express } from 'express';
import { z } from 'zod';

import type { Auth } from '../../lib/auth';
import { makeRequirePermission } from '../../middleware/require-permission';
import {
  getPublicProductBySlug,
  listBrands,
  listCategories,
  listPublicProducts,
} from './catalog.service';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/);
const positiveInt = z.coerce.number().int().positive();

/**
 * Public catalogue read routes. Catalogue write routes are deliberately kept
 * out until the required audit-log write path is implemented.
 */
export function registerCatalogRoutes(app: Express, auth: Auth): void {
  const requireCatalogRead = makeRequirePermission(auth, 'catalog:read');

  app.get('/catalog/categories', async (_req, res, next) => {
    try {
      const categories = await listCategories(true);
      res.json({ categories });
    } catch (err) {
      next(err);
    }
  });

  app.get('/catalog/brands', async (_req, res, next) => {
    try {
      const brands = await listBrands(true);
      res.json({ brands });
    } catch (err) {
      next(err);
    }
  });

  app.get('/catalog/products', async (req, res, next) => {
    try {
      const parsed = z
        .object({
          categoryId: objectId.optional(),
          brandId: objectId.optional(),
          search: z.string().trim().max(100).optional(),
          page: positiveInt.optional(),
          pageSize: positiveInt.max(100).optional(),
        })
        .safeParse(req.query);
      if (!parsed.success) {
        res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: 'Invalid catalogue query' },
        });
        return;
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

  // Permission-protected catalogue listing for staff; no write operations.
  app.get('/admin/catalog/categories', requireCatalogRead, async (_req, res, next) => {
    try {
      res.json({ categories: await listCategories(false) });
    } catch (err) {
      next(err);
    }
  });
}
