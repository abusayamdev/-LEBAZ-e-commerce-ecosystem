import { Types, type ClientSession } from 'mongoose';

import { AuditLogModel } from './audit-log.model';

export interface AuditInput {
  actorUserId?: string;
  actorType: 'user' | 'system' | 'job' | 'provider_webhook';
  action: string;
  entityType: string;
  entityId: string;
  before?: Record<string, number | string | boolean | null>;
  after?: Record<string, number | string | boolean | null>;
  reason?: string;
  requestId: string;
}

/** Persist an allowlisted audit snapshot atomically with the business change. */
export async function writeAudit(input: AuditInput, session: ClientSession): Promise<void> {
  const allowedSnapshot = (value?: AuditInput['before']) =>
    value
      ? Object.fromEntries(
          Object.entries(value).filter(([key]) =>
            [
              'stockOnHand',
              'reservedQty',
              'availableQty',
              'inventoryVersion',
              'pricePoisha',
              'compareAtPoisha',
              'code',
              'type',
              'value',
              'minOrderPoisha',
              'maxDiscountPoisha',
              'startsAt',
              'endsAt',
              'totalLimit',
              'perCustomerLimit',
              'redeemedCount',
              'isActive',
              'prepaidReservationMs',
              'codConfirmationMs',
              'allocationExpiryPollMs',
              'zoneCode',
              'deliveryChargePoisha',
              'upazilaId',
              'allocationStatus',
              'paymentStatus',
              'fulfilmentStatus',
            ].includes(key),
          ),
        )
      : undefined;

  await AuditLogModel.create(
    [
      {
        ...(input.actorUserId ? { actorUserId: new Types.ObjectId(input.actorUserId) } : {}),
        actorType: input.actorType,
        action: input.action,
        entityType: input.entityType,
        entityId: new Types.ObjectId(input.entityId),
        ...(input.before ? { before: allowedSnapshot(input.before) } : {}),
        ...(input.after ? { after: allowedSnapshot(input.after) } : {}),
        ...(input.reason ? { reason: input.reason } : {}),
        requestId: input.requestId,
      },
    ],
    { session },
  );
}
