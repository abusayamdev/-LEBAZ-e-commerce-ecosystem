import type { Express } from 'express';
import { z } from 'zod';

import type { Auth } from '../../lib/auth';
import { HttpError } from '../../lib/http-error';
import { makeRequireAuth, makeRequirePermission } from '../../middleware/require-permission';
import {
  createAddress,
  createRole,
  listAddresses,
  listRoles,
  type AuthenticatedRequest,
} from './identity.service';

const objectIdString = z.string().regex(/^[0-9a-fA-F]{24}$/, 'invalid_object_id');
const BD_PHONE = /^\+8801[3-9]\d{8}$/;

const createAddressSchema = z.object({
  recipientName: z.string().trim().min(1).max(100),
  phone: z.string().regex(BD_PHONE, 'invalid_bd_phone'),
  divisionId: objectIdString,
  districtId: objectIdString,
  upazilaId: objectIdString,
  addressDetail: z.string().trim().min(1),
  label: z.string().trim().max(50).optional(),
  isDefault: z.boolean().optional(),
  areaSnapshot: z.object({
    divisionBn: z.string().min(1),
    divisionEn: z.string().min(1),
    districtBn: z.string().min(1),
    districtEn: z.string().min(1),
    upazilaBn: z.string().min(1),
    upazilaEn: z.string().min(1),
  }),
});

const createRoleSchema = z.object({
  name: z
    .string()
    .trim()
    .regex(/^[a-z][a-z0-9_]*$/, 'invalid_role_name')
    .max(50),
  displayNameBn: z.string().trim().min(1).max(100),
  displayNameEn: z.string().trim().max(100).optional(),
  // Code SYNTAX only here; catalogue membership is enforced at seed/config
  // level (OD-14/DB-26) — unknown codes simply match no endpoint check.
  permissions: z.array(z.string().regex(/^[a-z]+:[a-z_]+$/, 'invalid_permission_code')).default([]),
});

function presentAddress(a: Record<string, unknown>) {
  const { _id, __v, userId, deletedAt, ...rest } = a as Record<string, unknown> & {
    _id?: unknown;
  };
  void userId;
  void deletedAt;
  void __v;
  return { id: String(_id), ...rest };
}

/** Identity routes: profile, addresses (auth), roles admin (permission). */
export function registerIdentityRoutes(app: Express, auth: Auth): void {
  const requireAuth = makeRequireAuth(auth);

  app.get('/me', requireAuth, (req, res) => {
    const user = (req as AuthenticatedRequest).user;
    res.json({ user });
  });

  app.get('/me/addresses', requireAuth, async (req, res, next) => {
    try {
      const user = (req as AuthenticatedRequest).user;
      const addresses = await listAddresses(user!.id);
      res.json({ addresses: addresses.map((a) => presentAddress(a as never)) });
    } catch (err) {
      next(err);
    }
  });

  app.post('/me/addresses', requireAuth, async (req, res, next) => {
    try {
      const parsed = createAddressSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new HttpError(400, 'VALIDATION_ERROR', 'Invalid address payload'));
        return;
      }
      const user = (req as AuthenticatedRequest).user;
      const created = await createAddress(user!.id, parsed.data);
      res.status(201).json({ address: presentAddress(created as never) });
    } catch (err) {
      next(err);
    }
  });

  const requireRolesManage = makeRequirePermission(auth, 'roles:manage');

  app.get('/admin/roles', requireRolesManage, async (_req, res, next) => {
    try {
      const roles = await listRoles();
      res.json({
        roles: roles.map((r) => {
          const { _id, ...rest } = r as unknown as Record<string, unknown>;
          return { id: String(_id), ...rest };
        }),
      });
    } catch (err) {
      next(err);
    }
  });

  app.post('/admin/roles', requireRolesManage, async (req, res, next) => {
    try {
      const parsed = createRoleSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new HttpError(400, 'VALIDATION_ERROR', 'Invalid role payload'));
        return;
      }
      const role = await createRole(parsed.data);
      res.status(201).json({ role });
    } catch (err) {
      next(err);
    }
  });
}
