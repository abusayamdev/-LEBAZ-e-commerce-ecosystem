import { cacheLife, cacheTag } from 'next/cache';

import { apiFetch } from './api';
import { DEFAULT_LOCALE, type Locale } from './strings';

/** Minimal category shape the storefront header needs (server-projected). */
export interface NavCategory {
  id: string;
  slug: string;
  name: string;
}

export interface HomeCategory {
  id: string;
  slug: string;
  name: string;
  imageUrl?: string;
}

export interface HomeProduct {
  id: string;
  slug: string;
  name: string;
  categoryName?: string;
  imageUrl?: string;
  imageAlt: string;
  /** Lowest active variant price returned by the backend (server-computed). */
  pricePoisha: number;
  compareAtPoisha?: number;
  isAvailable: boolean;
}

export interface HomeCatalogue {
  categories: HomeCategory[];
  products: HomeProduct[];
  productTotal: number;
  /** False when the catalogue API could not be reached (distinct from empty). */
  catalogueAvailable: boolean;
}

interface ApiCategory {
  _id?: string;
  id?: string;
  parentId?: string | null;
  nameBn?: string;
  nameEn?: string;
  slug?: string;
  imageUrl?: string;
}

interface ApiProductImage {
  url?: string;
  altBn?: string;
  altEn?: string;
  sortOrder?: number;
}

interface ApiVariant {
  pricePoisha?: number;
  compareAtPoisha?: number | null;
  isAvailable?: boolean;
}

interface ApiProduct {
  _id?: string;
  id?: string;
  categoryId?: string;
  slug?: string;
  nameBn?: string;
  nameEn?: string;
  images?: ApiProductImage[];
  variants?: ApiVariant[];
}

interface CategoryRecord extends HomeCategory {
  parentId: string | null;
}

function categoryName(category: ApiCategory, locale: Locale): string {
  if (locale === 'bn') return category.nameBn ?? category.nameEn ?? '';
  return category.nameEn ?? category.nameBn ?? '';
}

function productName(product: ApiProduct, locale: Locale): string {
  if (locale === 'bn') return product.nameBn ?? product.nameEn ?? '';
  return product.nameEn ?? product.nameBn ?? '';
}

/**
 * Published categories (public catalogue read, cached server-side).
 * Navigation/home must never block rendering: unreachable API -> empty list.
 */
async function getCategoryRecords(locale: Locale): Promise<CategoryRecord[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('catalog-categories');

  try {
    const data = await apiFetch<{ categories?: ApiCategory[] }>('/catalog/categories', {
      signal: AbortSignal.timeout(2500),
    });
    const list = Array.isArray(data.categories) ? data.categories : [];
    return list
      .map((category) => ({
        id: String(category._id ?? category.id ?? ''),
        parentId: category.parentId ? String(category.parentId) : null,
        slug: category.slug ?? '',
        name: categoryName(category, locale),
        imageUrl: category.imageUrl,
      }))
      .filter((category) => category.id !== '' && category.slug !== '' && category.name !== '');
  } catch {
    return [];
  }
}

/** Top-level published categories for the storefront navigation (cached). */
export async function getNavCategories(locale: Locale = DEFAULT_LOCALE): Promise<NavCategory[]> {
  const records = await getCategoryRecords(locale);
  return records
    .filter((category) => !category.parentId)
    .slice(0, 8)
    .map(({ id, slug, name }) => ({ id, slug, name }));
}

interface ProductRecords {
  items: Array<Omit<HomeProduct, 'categoryName'> & { categoryId: string }>;
  totalItems: number;
  available: boolean;
}

/**
 * Newest published products (public catalogue read — sorted by createdAt desc
 * by the API). Projected to the minimal serializable card shape; availability
 * is the API boolean only (never an exact stock count — OQ-13 OPEN).
 */
async function getProductRecords(locale: Locale): Promise<ProductRecords> {
  'use cache';
  cacheLife('minutes');
  cacheTag('catalog-products');

  try {
    const data = await apiFetch<{ items?: ApiProduct[]; totalItems?: number }>(
      '/catalog/products?pageSize=8',
      { signal: AbortSignal.timeout(2500) },
    );
    const list = Array.isArray(data.items) ? data.items : [];
    const items = list.flatMap((product) => {
      const id = String(product._id ?? product.id ?? '');
      const slug = product.slug ?? '';
      const name = productName(product, locale);
      if (id === '' || slug === '' || name === '') return [];

      const images = [...(product.images ?? [])].sort(
        (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
      );
      const firstImage = images.find((image) => typeof image.url === 'string' && image.url !== '');
      const imageAlt =
        (locale === 'bn'
          ? (firstImage?.altBn ?? firstImage?.altEn)
          : (firstImage?.altEn ?? firstImage?.altBn)) ?? name;

      const variants = product.variants ?? [];
      const priced = variants.filter(
        (variant): variant is ApiVariant & { pricePoisha: number } =>
          typeof variant.pricePoisha === 'number' &&
          Number.isInteger(variant.pricePoisha) &&
          variant.pricePoisha > 0,
      );
      if (priced.length === 0) return [];

      const lowest = priced.reduce((min, variant) =>
        variant.pricePoisha < min.pricePoisha ? variant : min,
      );
      const compareAtPoisha =
        typeof lowest.compareAtPoisha === 'number' && lowest.compareAtPoisha > lowest.pricePoisha
          ? lowest.compareAtPoisha
          : undefined;

      return [
        {
          id,
          slug,
          name,
          categoryId: product.categoryId ? String(product.categoryId) : '',
          imageUrl: firstImage?.url,
          imageAlt,
          pricePoisha: lowest.pricePoisha,
          compareAtPoisha,
          isAvailable: variants.some((variant) => variant.isAvailable === true),
        },
      ];
    });

    return {
      items,
      totalItems: typeof data.totalItems === 'number' ? data.totalItems : items.length,
      available: true,
    };
  } catch {
    return { items: [], totalItems: 0, available: false };
  }
}

/** Mobile-first home page data (categories + newest products), cached. */
export async function getHomeCatalogue(locale: Locale = DEFAULT_LOCALE): Promise<HomeCatalogue> {
  'use cache';
  cacheLife('minutes');
  cacheTag('catalog-categories', 'catalog-products');

  const [categories, productRecords] = await Promise.all([
    getCategoryRecords(locale),
    getProductRecords(locale),
  ]);
  const nameById = new Map(categories.map((category) => [category.id, category.name]));
  const topLevel = categories
    .filter((category) => !category.parentId)
    .slice(0, 8)
    .map(({ id, slug, name, imageUrl }) => ({ id, slug, name, imageUrl }));
  const products = productRecords.items.map(({ categoryId, ...rest }) => ({
    ...rest,
    categoryName: categoryId !== '' ? nameById.get(categoryId) : undefined,
  }));

  return {
    categories: topLevel,
    products,
    productTotal: productRecords.totalItems,
    catalogueAvailable: productRecords.available,
  };
}
