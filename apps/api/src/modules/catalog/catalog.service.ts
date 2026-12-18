import { Types } from 'mongoose';

import { HttpError } from '../../lib/http-error';
import { withTransaction } from '../../lib/transaction';
import { writeAudit } from '../audit/audit.service';
import { InventoryModel } from '../inventory/inventory.model';
import { BrandModel, type Brand } from './brand.model';
import { CategoryModel, type Category } from './category.model';
import { ProductModel, type Product } from './product.model';
import { VariantModel, type Variant } from './variant.model';
import { getAvailabilityMap } from '../inventory/inventory.service';

type LeanProduct = Product & { _id: unknown };
type LeanVariant = Variant & { _id: unknown };

function isDuplicateKey(err: unknown): boolean {
  return Boolean(err && typeof err === 'object' && (err as { code?: number }).code === 11000);
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// --- Presenters (DTO shaping; snapshots later copy these display fields) ---

export function presentVariant(v: LeanVariant, availableQty: number | null) {
  const { _id, productId, ...rest } = v as unknown as Record<string, unknown> & {
    _id: unknown;
    productId: unknown;
  };
  // OQ-13 remains OPEN: customer-facing payloads expose availability state,
  // never an exact stock count. Admin inventory endpoints retain exact counts.
  return {
    id: String(_id),
    productId: String(productId),
    ...rest,
    isAvailable: availableQty !== null && availableQty > 0,
  };
}

export function presentProduct(
  p: LeanProduct,
  variants: LeanVariant[],
  availability: Map<string, number>,
) {
  const { _id, categoryId, brandId, ...rest } = p as unknown as Record<string, unknown> & {
    _id: unknown;
    categoryId: unknown;
    brandId?: unknown;
  };
  return {
    id: String(_id),
    categoryId: String(categoryId),
    brandId: brandId ? String(brandId) : null,
    ...rest,
    variants: variants.map((v) => presentVariant(v, availability.get(String(v._id)) ?? 0)),
  };
}

// --- Categories --------------------------------------------------------------

async function assertParentChain(parentId: string | undefined, selfId?: string): Promise<void> {
  const visited = new Set<string>();
  if (selfId) visited.add(selfId);
  let cursor: string | undefined = parentId;
  while (cursor) {
    if (visited.has(cursor)) {
      throw new HttpError(422, 'VALIDATION_ERROR', 'Category parent would create a cycle');
    }
    visited.add(cursor);
    const parent = (await CategoryModel.findById(cursor).lean()) as Category | null;
    if (!parent) throw new HttpError(404, 'NOT_FOUND', 'Parent category not found');
    cursor = (parent as { parentId?: unknown }).parentId
      ? String((parent as { parentId: unknown }).parentId)
      : undefined;
  }
}

export async function createCategory(input: {
  parentId?: string;
  nameBn: string;
  nameEn?: string;
  slug: string;
  imageUrl?: string;
  sortOrder?: number;
  isPublished?: boolean;
}): Promise<Category> {
  await assertParentChain(input.parentId);
  try {
    const created = await CategoryModel.create(input);
    return created.toObject() as Category;
  } catch (err) {
    if (isDuplicateKey(err))
      throw new HttpError(409, 'DUPLICATE_SLUG', 'Category slug already exists');
    throw err;
  }
}

export async function listCategories(
  publishedOnly: boolean,
  page = 1,
  pageSize = 50,
): Promise<{ items: Category[]; totalItems: number; page: number; pageSize: number }> {
  const filter = publishedOnly ? { isPublished: true } : {};
  const safePage = Math.max(1, page);
  const safePageSize = Math.min(100, Math.max(1, pageSize));
  const [items, totalItems] = await Promise.all([
    CategoryModel.find(filter)
      .sort({ sortOrder: 1, nameBn: 1 })
      .skip((safePage - 1) * safePageSize)
      .limit(safePageSize)
      .lean(),
    CategoryModel.countDocuments(filter),
  ]);
  return { items: items as Category[], totalItems, page: safePage, pageSize: safePageSize };
}

export async function updateCategory(
  id: string,
  input: Partial<{
    parentId: string | null;
    nameBn: string;
    nameEn: string;
    slug: string;
    imageUrl: string;
    sortOrder: number;
    isPublished: boolean;
  }>,
): Promise<Category> {
  const category = await CategoryModel.findById(id);
  if (!category) throw new HttpError(404, 'NOT_FOUND', 'Category not found');
  const nextParentId =
    input.parentId === null
      ? undefined
      : input.parentId === undefined
        ? category.parentId
          ? String(category.parentId)
          : undefined
        : input.parentId;
  await assertParentChain(nextParentId, id);
  if (input.parentId === null) category.parentId = undefined;
  else if (input.parentId !== undefined) category.parentId = new Types.ObjectId(input.parentId);
  for (const [key, value] of Object.entries(input)) {
    if (key !== 'parentId') (category as unknown as Record<string, unknown>)[key] = value;
  }
  try {
    await category.save();
    return category.toObject() as Category;
  } catch (err) {
    if (isDuplicateKey(err))
      throw new HttpError(409, 'DUPLICATE_SLUG', 'Category slug already exists');
    throw err;
  }
}

export async function deleteCategory(id: string): Promise<void> {
  const category = await CategoryModel.findById(id);
  if (!category) throw new HttpError(404, 'NOT_FOUND', 'Category not found');
  const [childCount, productCount] = await Promise.all([
    CategoryModel.countDocuments({ parentId: id }),
    ProductModel.countDocuments({ categoryId: id }),
  ]);
  if (childCount || productCount) {
    throw new HttpError(
      409,
      'CATEGORY_IN_USE',
      'Category with child categories or products cannot be deleted',
    );
  }
  await category.deleteOne();
}

// --- Brands ------------------------------------------------------------------

export async function createBrand(input: {
  nameBn: string;
  nameEn?: string;
  slug: string;
  logoUrl?: string;
  websiteUrl?: string;
  sortOrder?: number;
}): Promise<Brand> {
  try {
    const created = await BrandModel.create(input);
    return created.toObject() as Brand;
  } catch (err) {
    if (isDuplicateKey(err))
      throw new HttpError(409, 'DUPLICATE_SLUG', 'Brand slug already exists');
    throw err;
  }
}

export async function listBrands(
  activeOnly: boolean,
  page = 1,
  pageSize = 50,
): Promise<{ items: Brand[]; totalItems: number; page: number; pageSize: number }> {
  const filter = activeOnly ? { status: 'active' } : {};
  const safePage = Math.max(1, page);
  const safePageSize = Math.min(100, Math.max(1, pageSize));
  const [items, totalItems] = await Promise.all([
    BrandModel.find(filter)
      .sort({ sortOrder: 1, nameBn: 1 })
      .skip((safePage - 1) * safePageSize)
      .limit(safePageSize)
      .lean(),
    BrandModel.countDocuments(filter),
  ]);
  return { items: items as Brand[], totalItems, page: safePage, pageSize: safePageSize };
}

export async function updateBrand(
  id: string,
  input: Partial<{
    nameBn: string;
    nameEn: string;
    slug: string;
    logoUrl: string;
    websiteUrl: string;
    sortOrder: number;
    status: 'active' | 'archived';
  }>,
): Promise<Brand> {
  const brand = await BrandModel.findById(id);
  if (!brand) throw new HttpError(404, 'NOT_FOUND', 'Brand not found');
  Object.assign(brand, input);
  try {
    await brand.save();
    return brand.toObject() as Brand;
  } catch (err) {
    if (isDuplicateKey(err))
      throw new HttpError(409, 'DUPLICATE_SLUG', 'Brand slug already exists');
    throw err;
  }
}

// --- Products & variants -----------------------------------------------------

export async function createProduct(input: Record<string, unknown>): Promise<Product> {
  const category = await CategoryModel.findById(input.categoryId as string).lean();
  if (!category) throw new HttpError(404, 'NOT_FOUND', 'Category not found');
  if (input.brandId) {
    const brand = await BrandModel.findById(input.brandId as string).lean();
    if (!brand) throw new HttpError(404, 'NOT_FOUND', 'Brand not found');
    if (brand.status !== 'active') {
      throw new HttpError(
        422,
        'INACTIVE_BRAND',
        'Archived brands cannot be assigned to new products',
      );
    }
  }
  try {
    const created = await ProductModel.create(input);
    return created.toObject() as Product;
  } catch (err) {
    if (isDuplicateKey(err))
      throw new HttpError(409, 'DUPLICATE_SLUG', 'Product slug already exists');
    throw err;
  }
}

export async function createVariant(
  input: Record<string, unknown>,
  audit: { actorUserId: string; requestId: string },
): Promise<Variant> {
  const product = await ProductModel.findById(input.productId as string).lean();
  if (!product) throw new HttpError(404, 'NOT_FOUND', 'Product not found');
  if (
    typeof input.compareAtPoisha === 'number' &&
    typeof input.pricePoisha === 'number' &&
    input.compareAtPoisha < input.pricePoisha
  ) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'compareAtPoisha must be >= pricePoisha');
  }
  try {
    return await withTransaction(async (session) => {
      const [created] = await VariantModel.create([input], { session });
      await writeAudit(
        {
          actorUserId: audit.actorUserId,
          actorType: 'user',
          action: 'catalog.variant_price_set',
          entityType: 'variants',
          entityId: String(created._id),
          after: {
            pricePoisha: Number(created.pricePoisha),
            compareAtPoisha: created.compareAtPoisha ?? null,
          },
          requestId: audit.requestId,
        },
        session,
      );
      return created.toObject() as Variant;
    });
  } catch (err) {
    if (isDuplicateKey(err)) {
      throw new HttpError(
        409,
        'DUPLICATE_VARIANT',
        'SKU or size/colour combination already exists',
      );
    }
    throw err;
  }
}

export async function updateProduct(
  id: string,
  input: Partial<{
    categoryId: string;
    brandId: string | null;
    slug: string;
    nameBn: string;
    nameEn: string;
    shortDescBn: string;
    shortDescEn: string;
    longDescBn: string;
    longDescEn: string;
    fabricBn: string;
    fabricEn: string;
    careBn: string;
    careEn: string;
    images: unknown[];
    sizeChart: unknown;
    tags: string[];
    seoTitleBn: string;
    seoTitleEn: string;
    seoDescriptionBn: string;
    seoDescriptionEn: string;
  }>,
): Promise<Product> {
  const product = await ProductModel.findById(id);
  if (!product) throw new HttpError(404, 'NOT_FOUND', 'Product not found');
  if (input.categoryId) {
    const category = await CategoryModel.findById(input.categoryId).lean();
    if (!category) throw new HttpError(404, 'NOT_FOUND', 'Category not found');
  }
  if (input.brandId) {
    const brand = await BrandModel.findById(input.brandId).lean();
    if (!brand) throw new HttpError(404, 'NOT_FOUND', 'Brand not found');
    if (brand.status !== 'active') {
      throw new HttpError(422, 'INACTIVE_BRAND', 'Archived brands cannot be assigned to products');
    }
  }
  if (input.brandId === null) product.brandId = undefined;
  Object.assign(product, { ...input, ...(input.brandId === null ? { brandId: undefined } : {}) });
  try {
    await product.save();
    return product.toObject() as Product;
  } catch (err) {
    if (isDuplicateKey(err))
      throw new HttpError(409, 'DUPLICATE_SLUG', 'Product slug already exists');
    throw err;
  }
}

export async function updateVariant(
  id: string,
  input: Partial<{
    size: string;
    sizeCode: string;
    colourBn: string;
    colourEn: string;
    colourKey: string;
    colourCode: string;
    pricePoisha: number;
    compareAtPoisha: number | null;
    barcode: string | null;
    status: 'active' | 'inactive';
    images: unknown[];
  }>,
  audit: { actorUserId: string; requestId: string },
): Promise<Variant> {
  try {
    return await withTransaction(async (session) => {
      const variant = await VariantModel.findById(id, null, { session });
      if (!variant) throw new HttpError(404, 'NOT_FOUND', 'Variant not found');
      if (
        input.pricePoisha !== undefined &&
        input.compareAtPoisha !== undefined &&
        input.compareAtPoisha !== null &&
        input.compareAtPoisha < input.pricePoisha
      ) {
        throw new HttpError(422, 'VALIDATION_ERROR', 'compareAtPoisha must be >= pricePoisha');
      }
      if (input.status === 'inactive') {
        const inventory = await InventoryModel.findOne({ variantId: variant._id }, null, {
          session,
        }).lean();
        if (inventory && inventory.reservedQty > 0) {
          throw new HttpError(
            409,
            'VARIANT_RESERVED',
            'Variant cannot be deactivated while stock is reserved',
          );
        }
      }
      const beforePrice = variant.pricePoisha;
      const beforeCompareAt = variant.compareAtPoisha ?? null;
      if (input.barcode === null) variant.barcode = undefined;
      Object.assign(variant, {
        ...input,
        ...(input.barcode === null ? { barcode: undefined } : {}),
      });
      await variant.save({ session });
      const priceChanged =
        beforePrice !== variant.pricePoisha ||
        beforeCompareAt !== (variant.compareAtPoisha ?? null);
      if (priceChanged) {
        await writeAudit(
          {
            actorUserId: audit.actorUserId,
            actorType: 'user',
            action: 'catalog.variant_price_changed',
            entityType: 'variants',
            entityId: String(variant._id),
            before: { pricePoisha: beforePrice, compareAtPoisha: beforeCompareAt },
            after: {
              pricePoisha: variant.pricePoisha,
              compareAtPoisha: variant.compareAtPoisha ?? null,
            },
            requestId: audit.requestId,
          },
          session,
        );
      }
      return variant.toObject() as Variant;
    });
  } catch (err) {
    if (isDuplicateKey(err)) {
      throw new HttpError(
        409,
        'DUPLICATE_VARIANT',
        'SKU, barcode or size/colour combination already exists',
      );
    }
    throw err;
  }
}

export async function publishProduct(id: string): Promise<Product> {
  const product = (await ProductModel.findById(id).lean()) as LeanProduct | null;
  if (!product) throw new HttpError(404, 'NOT_FOUND', 'Product not found');
  const category = await CategoryModel.findById(product.categoryId).lean();
  if (!category?.isPublished) {
    throw new HttpError(422, 'PUBLISH_GATE_FAILED', 'Category must be published first');
  }
  if (!product.images || product.images.length === 0) {
    throw new HttpError(422, 'PUBLISH_GATE_FAILED', 'Product needs at least one image');
  }
  const activeVariants = await VariantModel.countDocuments({ productId: id, status: 'active' });
  if (activeVariants === 0) {
    throw new HttpError(422, 'PUBLISH_GATE_FAILED', 'Product needs at least one active variant');
  }
  const updated = await ProductModel.findByIdAndUpdate(
    id,
    { status: 'published' },
    { new: true },
  ).lean();
  return updated as Product;
}

export async function archiveProduct(id: string): Promise<Product> {
  const product = await ProductModel.findById(id);
  if (!product) throw new HttpError(404, 'NOT_FOUND', 'Product not found');
  product.status = 'archived';
  await product.save();
  return product.toObject() as Product;
}

export interface PublicProductQuery {
  categoryId?: string;
  brandId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export async function listPublicProducts(query: PublicProductQuery) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 20));
  const filter: Record<string, unknown> = { status: 'published' };
  if (query.categoryId) filter.categoryId = new Types.ObjectId(query.categoryId);
  if (query.brandId) filter.brandId = new Types.ObjectId(query.brandId);
  if (query.search) {
    const rx = new RegExp(escapeRegExp(query.search), 'i');
    filter.$or = [{ nameBn: rx }, { nameEn: rx }, { slug: rx }];
  }
  const skip = (page - 1) * pageSize;
  const [products, totalItems] = await Promise.all([
    ProductModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize).lean(),
    ProductModel.countDocuments(filter),
  ]);
  const productIds = (products as LeanProduct[]).map((p) => p._id);
  const variants = (await VariantModel.find({
    productId: { $in: productIds },
    status: 'active',
  }).lean()) as LeanVariant[];
  const availability = await getAvailabilityMap(variants.map((v) => String(v._id)));
  const byProduct = new Map<string, LeanVariant[]>();
  for (const v of variants) {
    const key = String(v.productId);
    byProduct.set(key, [...(byProduct.get(key) ?? []), v]);
  }
  return {
    items: (products as LeanProduct[]).map((p) =>
      presentProduct(p, byProduct.get(String(p._id)) ?? [], availability),
    ),
    totalItems,
    page,
    pageSize,
  };
}

export async function getPublicProductBySlug(slug: string) {
  const product = (await ProductModel.findOne({
    slug,
    status: 'published',
  }).lean()) as LeanProduct | null;
  if (!product) throw new HttpError(404, 'NOT_FOUND', 'Product not found');
  const variants = (await VariantModel.find({
    productId: product._id,
    status: 'active',
  }).lean()) as LeanVariant[];
  const availability = await getAvailabilityMap(variants.map((v) => String(v._id)));
  return presentProduct(product, variants, availability);
}

export interface AdminProductQuery {
  status?: 'draft' | 'published' | 'archived';
  search?: string;
  page?: number;
  pageSize?: number;
}

/**
 * Admin product list (all statuses, not just published). Unlike the public
 * presenters, this exposes exact per-variant `availableQty` — the admin
 * inventory surface is permitted exact stock counts (OQ-13 stays closed to
 * customers only).
 */
export async function listAdminProducts(query: AdminProductQuery) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 20));
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  if (query.search) {
    const rx = new RegExp(escapeRegExp(query.search), 'i');
    filter.$or = [{ nameBn: rx }, { nameEn: rx }, { slug: rx }];
  }
  const skip = (page - 1) * pageSize;
  const [products, totalItems] = await Promise.all([
    ProductModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize).lean(),
    ProductModel.countDocuments(filter),
  ]);
  const productIds = (products as LeanProduct[]).map((p) => p._id);
  const variants = (await VariantModel.find({
    productId: { $in: productIds },
  }).lean()) as LeanVariant[];
  const availability = await getAvailabilityMap(variants.map((v) => String(v._id)));
  const byProduct = new Map<string, LeanVariant[]>();
  for (const v of variants) {
    const key = String(v.productId);
    byProduct.set(key, [...(byProduct.get(key) ?? []), v]);
  }
  return {
    items: (products as LeanProduct[]).map((p) =>
      presentAdminProduct(p, byProduct.get(String(p._id)) ?? [], availability),
    ),
    totalItems,
    page,
    pageSize,
  };
}

function presentAdminProduct(
  p: LeanProduct,
  variants: LeanVariant[],
  availability: Map<string, number>,
) {
  const { _id, categoryId, brandId, ...rest } = p as unknown as Record<string, unknown> & {
    _id: unknown;
    categoryId: unknown;
    brandId?: unknown;
  };
  return {
    id: String(_id),
    categoryId: String(categoryId),
    brandId: brandId ? String(brandId) : null,
    ...rest,
    variantCount: variants.length,
    variants: variants.map((v) => {
      const {
        _id: vid,
        productId: vpid,
        ...vrest
      } = v as unknown as Record<string, unknown> & { _id: unknown; productId: unknown };
      return {
        id: String(vid),
        productId: String(vpid),
        ...vrest,
        availableQty: availability.get(String(vid)) ?? 0,
      };
    }),
  };
}

export async function getAdminProductById(id: string) {
  const product = (await ProductModel.findById(id).lean()) as LeanProduct | null;
  if (!product) throw new HttpError(404, 'NOT_FOUND', 'Product not found');
  const variants = (await VariantModel.find({ productId: product._id }).lean()) as LeanVariant[];
  const availability = await getAvailabilityMap(variants.map((v) => String(v._id)));
  return presentAdminProduct(product, variants, availability);
}
