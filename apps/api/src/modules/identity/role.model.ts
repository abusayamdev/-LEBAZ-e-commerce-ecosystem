import mongoose, { Schema, type InferSchemaType } from 'mongoose';

/** RBAC role document (DATA-DICTIONARY §5). Permission codes are validated
 *  against the app-owned catalogue at write time (DB-26); seeded values come
 *  from OD-14 when approved — this schema stores whatever the seed provides. */
const roleSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    displayNameBn: { type: String, required: true, trim: true },
    displayNameEn: { type: String, trim: true },
    permissions: { type: [String], default: [] },
    isSystem: { type: Boolean, default: false },
    status: { type: String, enum: ['active', 'archived'], default: 'active' },
  },
  { timestamps: true },
);

export type Role = InferSchemaType<typeof roleSchema>;
export const RoleModel = mongoose.models.Role ?? mongoose.model('Role', roleSchema);
