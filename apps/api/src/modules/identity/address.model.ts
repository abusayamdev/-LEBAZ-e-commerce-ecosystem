import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const BD_PHONE = /^\+8801[3-9]\d{8}$/;

const areaSnapshotSchema = new Schema(
  {
    divisionBn: { type: String, required: true },
    divisionEn: { type: String, required: true },
    districtBn: { type: String, required: true },
    districtEn: { type: String, required: true },
    upazilaBn: { type: String, required: true },
    upazilaEn: { type: String, required: true },
  },
  { _id: false },
);

/**
 * Customer address book entry (DATA-DICTIONARY §4).
 * `userId` references the Better Auth `user` collection id.
 * Area ids reference the `area_refs` supporting collection (model lands with
 * address reference data); snapshot names freeze display at save time.
 */
const addressSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, required: true },
    recipientName: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
    phone: { type: String, required: true, match: BD_PHONE },
    divisionId: { type: Schema.Types.ObjectId, required: true },
    districtId: { type: Schema.Types.ObjectId, required: true },
    upazilaId: { type: Schema.Types.ObjectId, required: true },
    addressDetail: { type: String, required: true, trim: true, minlength: 1 },
    label: { type: String, trim: true },
    areaSnapshot: { type: areaSnapshotSchema, required: true },
    isDefault: { type: Boolean, default: false },
    // Soft delete: field omitted (not null) when absent — partial index convention (DB-07).
    deletedAt: { type: Date },
  },
  { timestamps: true },
);

// At most one default address per user (partial unique, DB-07 convention).
addressSchema.index(
  { userId: 1 },
  { unique: true, partialFilterExpression: { isDefault: true, deletedAt: { $exists: false } } },
);
addressSchema.index({ divisionId: 1, districtId: 1, upazilaId: 1 });
addressSchema.index({ userId: 1, createdAt: -1 });

export type Address = InferSchemaType<typeof addressSchema>;
export const AddressModel = mongoose.models.Address ?? mongoose.model('Address', addressSchema);
