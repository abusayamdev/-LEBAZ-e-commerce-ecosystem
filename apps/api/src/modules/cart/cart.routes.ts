import type { Express } from 'express';
import { z } from 'zod';

import type { Auth } from '../../lib/auth';
import { HttpError } from '../../lib/http-error';
import { makeRequireAuth } from '../../middleware/require-permission';
import { type AuthenticatedRequest } from '../identity/identity.service';
import {
  addCartItem,
  addWishlistItem,
  getCart,
  getWishlist,
  removeCartItem,
  removeWishlistItem,
  setCartItemQty,
} from './cart.service';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/);

export function registerCartRoutes(app: Express, auth: Auth): void {
  const requireAuth = makeRequireAuth(auth);

  app.get('/me/cart', requireAuth, async (req, res, next) => {
    try {
      const user = (req as AuthenticatedRequest).user;
      res.json({ cart: await getCart(user!.id) });
    } catch (err) {
      next(err);
    }
  });

  app.post('/me/cart/items', requireAuth, async (req, res, next) => {
    try {
      const body = z
        .strictObject({ variantId: objectId, qty: z.number().int().positive() })
        .safeParse(req.body);
      if (!body.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid cart item payload');
      const user = (req as AuthenticatedRequest).user;
      res.status(200).json({
        cart: await addCartItem(user!.id, body.data.variantId, body.data.qty),
      });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/me/cart/items/:variantId', requireAuth, async (req, res, next) => {
    try {
      if (!objectId.safeParse(req.params.variantId).success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid variant id');
      }
      const body = z.strictObject({ qty: z.number().int().positive() }).safeParse(req.body);
      if (!body.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid cart quantity');
      const user = (req as AuthenticatedRequest).user;
      res.json({
        cart: await setCartItemQty(user!.id, req.params.variantId, body.data.qty),
      });
    } catch (err) {
      next(err);
    }
  });

  app.delete('/me/cart/items/:variantId', requireAuth, async (req, res, next) => {
    try {
      if (!objectId.safeParse(req.params.variantId).success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid variant id');
      }
      const user = (req as AuthenticatedRequest).user;
      res.json({ cart: await removeCartItem(user!.id, req.params.variantId) });
    } catch (err) {
      next(err);
    }
  });

  app.get('/me/wishlist', requireAuth, async (req, res, next) => {
    try {
      const user = (req as AuthenticatedRequest).user;
      res.json({ wishlist: await getWishlist(user!.id) });
    } catch (err) {
      next(err);
    }
  });

  app.post('/me/wishlist/items', requireAuth, async (req, res, next) => {
    try {
      const body = z.strictObject({ variantId: objectId }).safeParse(req.body);
      if (!body.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid wishlist payload');
      const user = (req as AuthenticatedRequest).user;
      res.status(200).json({
        wishlist: await addWishlistItem(user!.id, body.data.variantId),
      });
    } catch (err) {
      next(err);
    }
  });

  app.delete('/me/wishlist/items/:variantId', requireAuth, async (req, res, next) => {
    try {
      if (!objectId.safeParse(req.params.variantId).success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid variant id');
      }
      const user = (req as AuthenticatedRequest).user;
      res.json({ wishlist: await removeWishlistItem(user!.id, req.params.variantId) });
    } catch (err) {
      next(err);
    }
  });
}
