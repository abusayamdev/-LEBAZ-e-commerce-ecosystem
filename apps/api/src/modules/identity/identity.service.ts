import type { Request } from 'express';
import { Types } from 'mongoose';

import { withTransaction } from '../../lib/transaction';
import type { Auth } from '../../lib/auth';
import { AddressModel, type Address } from './address.model';
import { RoleModel, type Role } from './role.model';

/** Shape of the session user we rely on (Better Auth user + additionalFields). */
export interface SessionUser {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  locale?: string | null;
  role?: string | null;
}

export interface AuthenticatedRequest extends Request {
  user?: SessionUser;
}

/** Convert Node req headers to web Headers for auth.api.getSession. */
export function toWebHeaders(req: Request): Headers {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) headers.set(key, value.join(', '));
    else if (value !== undefined) headers.set(key, value);
  }
  return headers;
}

export async function getSessionUser(auth: Auth, req: Request): Promise<SessionUser | null> {
  const session = await auth.api.getSession({ headers: toWebHeaders(req) });
  if (!session?.user) return null;
  const user = session.user as unknown as SessionUser & { id?: string };
  return {
    id: String(user.id),
    email: user.email,
    name: user.name,
    phone: user.phone ?? null,
    locale: user.locale ?? null,
    role: user.role ?? null,
  };
}

// --- Roles -----------------------------------------------------------------

export async function listRoles(): Promise<Role[]> {
  return RoleModel.find({ status: 'active' }).sort({ name: 1 }).lean();
}

export async function createRole(input: {
  name: string;
  displayNameBn: string;
  displayNameEn?: string;
  permissions: string[];
}): Promise<Role> {
  const role = await RoleModel.create({ ...input, isSystem: false, status: 'active' });
  return role.toObject() as Role;
}

// --- Addresses ---------------------------------------------------------------

export type CreateAddressInput = {
  recipientName: string;
  phone: string;
  divisionId: string;
  districtId: string;
  upazilaId: string;
  addressDetail: string;
  label?: string;
  isDefault?: boolean;
  // TODO(area_refs): resolve from reference data instead of client-supplied
  // snapshot when the area reference module lands (DB-19 governance).
  areaSnapshot: {
    divisionBn: string;
    divisionEn: string;
    districtBn: string;
    districtEn: string;
    upazilaBn: string;
    upazilaEn: string;
  };
};

export async function listAddresses(userId: string): Promise<Address[]> {
  return AddressModel.find({ userId: new Types.ObjectId(userId), deletedAt: { $exists: false } })
    .sort({ isDefault: -1, createdAt: -1 })
    .lean();
}

export async function createAddress(userId: string, input: CreateAddressInput): Promise<Address> {
  const uid = new Types.ObjectId(userId);
  return withTransaction(async (session) => {
    if (input.isDefault) {
      await AddressModel.updateMany(
        { userId: uid, isDefault: true },
        { $set: { isDefault: false } },
        { session },
      );
    }
    const [created] = await AddressModel.create(
      [
        {
          userId: uid,
          recipientName: input.recipientName,
          phone: input.phone,
          divisionId: new Types.ObjectId(input.divisionId),
          districtId: new Types.ObjectId(input.districtId),
          upazilaId: new Types.ObjectId(input.upazilaId),
          addressDetail: input.addressDetail,
          label: input.label,
          areaSnapshot: input.areaSnapshot,
          isDefault: input.isDefault ?? false,
        },
      ],
      { session },
    );
    return created.toObject() as Address;
  });
}
