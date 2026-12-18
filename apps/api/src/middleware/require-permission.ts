import type { NextFunction, Request, Response } from 'express';

import { HttpError } from '../lib/http-error';
import type { Auth } from '../lib/auth';
import { RoleModel } from '../modules/identity/role.model';
import { getSessionUser, type AuthenticatedRequest } from '../modules/identity/identity.service';

/** Require a valid session (401). Attaches `req.user`. */
export function makeRequireAuth(auth: Auth) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await getSessionUser(auth, req);
      if (!user) {
        next(new HttpError(401, 'UNAUTHORIZED', 'Authentication required'));
        return;
      }
      (req as AuthenticatedRequest).user = user;
      next();
    } catch (err) {
      next(err);
    }
  };
}

/**
 * Require session + a named permission from the user's role (403 otherwise).
 * Deny-by-default: unknown role or missing code never passes (DB-26).
 */
export function makeRequirePermission(auth: Auth, permission: string) {
  const requireAuth = makeRequireAuth(auth);
  return (req: Request, res: Response, next: NextFunction): void => {
    requireAuth(req, res, async (err?: unknown) => {
      if (err) {
        next(err);
        return;
      }
      try {
        const user = (req as AuthenticatedRequest).user;
        const roleName = user?.role ?? 'customer';
        const role = await RoleModel.findOne({ name: roleName, status: 'active' }).lean();
        if (!role || !role.permissions.includes(permission)) {
          next(new HttpError(403, 'FORBIDDEN', 'Permission denied'));
          return;
        }
        next();
      } catch (e) {
        next(e);
      }
    });
  };
}
