import { Types } from 'mongoose';

import { HttpError } from '../../lib/http-error';
import { BrandModel, type Brand } from './brand.model';
import { CategoryModel, type Category } from './category.model';
import { ProductModel, type Product } from './product.model';
import { VariantModel, type Variant } from './variant.model';
import { getAvailabilityMap } from '../inventory/inventory.service';

type LeanProduct = Product & { _id: unknown };
type LeanVariant = Variant & { _id: unknown };

const MAX_DEPTH = 10;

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
  return { id: String(_id), productId: String(productId), ...rest, availableQty };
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
  if (!parentId) return;
  let cursor: string | undefined = parentId;
  for (let depth = 0; depth < MAX_DEPTH; depth++) {
    if (selfId && cursor === selfId) {
      throw new HttpError(422, 'VALIDATION_ERROR', 'Category parent would create a cycle');
    }
    const parent = (await CategoryModel.findById(cursor).lean()) as Category | null;
    if (!parent) throw new HttpError(404, 'NOT_FOUND', 'Parent category not found');
    cursor = (parent as { parentId?: unknown }).parentId
      ? String((parent as { parentId: unknown }).parentId)
      : undefined;
    if (!cursor) return;
  }
  throw new HttpError(422, 'VALIDATION_ERROR', 'Category depth exceeds maximum');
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

export async function listCategories(publishedOnly: boolean): Promise<Category[]> {
  const filter = publishedOnly ? { isPublished: true } : {};
  return CategoryModel.find(filter).sort({ sortOrder: 1, nameBn: 1 }).lean() as Promise<Category[]>;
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

export async function listBrands(activeOnly: boolean): Promise<Brand[]> {
  const filter = activeOnly ? { status: 'active' } : {};
  return BrandModel.find(filter).sort({ sortOrder: 1, nameBn: 1 }).lean() as Promise<Brand[]>;
}

// --- Products & variants -----------------------------------------------------

export async function createProduct(input: Record<string, unknown>): Promise<Product> {
  const category = await CategoryModel.findById(input.categoryId as string).lean();
  if (!category) throw new HttpError(404, 'NOT_FOUND', 'Category not found');
  if (input.brandId) {
    const brand = await BrandModel.findById(input.brandId as string).lean();
    if (!brand) throw new HttpError(404, 'NOT_FOUND', 'Brand not found');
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

export async function createVariant(input: Record<string, unknown>): Promise<Variant> {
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
    const created = await VariantModel.create(input);
    return created.toObject() as Variant;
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
