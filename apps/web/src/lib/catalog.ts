import { cacheLife, cacheTag } from 'next/cache';

import { ApiError, apiFetch } from './api';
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
  id?: string;
  size?: string;
  sizeCode?: string;
  colourBn?: string;
  colourEn?: string;
  colourCode?: string;
  pricePoisha?: number;
  compareAtPoisha?: number | null;
  isAvailable?: boolean;
  images?: ApiProductImage[];
}

interface ApiProduct {
  _id?: string;
  id?: string;
  categoryId?: string;
  slug?: string;
  nameBn?: string;
  nameEn?: string;
  shortDescBn?: string;
  shortDescEn?: string;
  longDescBn?: string;
  longDescEn?: string;
  fabricBn?: string;
  fabricEn?: string;
  careBn?: string;
  careEn?: string;
  images?: ApiProductImage[];
  sizeChart?: {
    unit?: 'cm' | 'inch';
    rows?: Array<{
      sizeCode?: string;
      labelBn?: string;
      labelEn?: string;
      valueBn?: string;
      valueEn?: string;
    }>;
  };
  variants?: ApiVariant[];
}

interface CategoryRecord extends HomeCategory {
  parentId: string | null;
}

interface CategoryRecords {
  items: CategoryRecord[];
  available: boolean;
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
async function getCategoryRecords(locale: Locale): Promise<CategoryRecords> {
  'use cache';
  cacheLife('minutes');
  cacheTag('catalog-categories');

  try {
    const data = await apiFetch<{ categories?: ApiCategory[] }>('/catalog/categories', {
      signal: AbortSignal.timeout(2500),
    });
    const list = Array.isArray(data.categories) ? data.categories : [];
    return {
      items: list
        .map((category) => ({
          id: String(category._id ?? category.id ?? ''),
          parentId: category.parentId ? String(category.parentId) : null,
          slug: category.slug ?? '',
          name: categoryName(category, locale),
          imageUrl: category.imageUrl,
        }))
        .filter((category) => category.id !== '' && category.slug !== '' && category.name !== ''),
      available: true,
    };
  } catch {
    return { items: [], available: false };
  }
}

/** Top-level published categories for the storefront navigation (cached). */
export async function getNavCategories(locale: Locale = DEFAULT_LOCALE): Promise<NavCategory[]> {
  const records = await getCategoryRecords(locale);
  return records.items
    .filter((category) => !category.parentId)
    .slice(0, 8)
    .map(({ id, slug, name }) => ({ id, slug, name }));
}

interface ProductRecords {
  items: Array<Omit<HomeProduct, 'categoryName'> & { categoryId: string }>;
  totalItems: number;
  available: boolean;
}

export interface CatalogListing {
  products: HomeProduct[];
  totalItems: number;
  page: number;
  pageSize: number;
  catalogueAvailable: boolean;
}

export interface PublishedCategory {
  id: string;
  slug: string;
  name: string;
}

export interface ProductDetail {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  longDescription?: string;
  fabric?: string;
  care?: string;
  categoryName?: string;
  categorySlug?: string;
  images: Array<{ url: string; alt: string }>;
  variants: Array<{
    id: string;
    size: string;
    sizeCode: string;
    colour: string;
    colourCode?: string;
    pricePoisha: number;
    compareAtPoisha?: number;
    isAvailable: boolean;
    images: Array<{ url: string; alt: string }>;
  }>;
  sizeChart?: {
    unit: 'cm' | 'inch';
    rows: Array<{ sizeCode: string; label: string; value: string }>;
  };
}

export async function getPublishedCategoryBySlug(
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<{ category?: PublishedCategory; catalogueAvailable: boolean }> {
  const records = await getCategoryRecords(locale);
  const category = records.items.find((item) => item.slug === slug);
  return {
    category: category ? { id: category.id, slug: category.slug, name: category.name } : undefined,
    catalogueAvailable: records.available,
  };
}

export interface CatalogQuery {
  categoryId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

/**
 * Newest published products (public catalogue read — sorted by createdAt desc
 * by the API). Projected to the minimal serializable card shape; availability
 * is the API boolean only (never an exact stock count — OQ-13 OPEN).
 */
async function getProductRecords(
  locale: Locale,
  query: CatalogQuery = {},
): Promise<ProductRecords> {
  'use cache';
  cacheLife('minutes');
  cacheTag('catalog-products');

  try {
    const params = new URLSearchParams();
    if (query.categoryId) params.set('categoryId', query.categoryId);
    if (query.search) params.set('search', query.search);
    params.set('page', String(query.page ?? 1));
    params.set('pageSize', String(query.pageSize ?? 20));
    const data = await apiFetch<{ items?: ApiProduct[]; totalItems?: number }>(
      `/catalog/products?${params.toString()}`,
      { signal: AbortSignal.timeout(2500) },
      locale,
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

  const [categoryRecords, productRecords] = await Promise.all([
    getCategoryRecords(locale),
    getProductRecords(locale, { page: 1, pageSize: 8 }),
  ]);
  const nameById = new Map(categoryRecords.items.map((category) => [category.id, category.name]));
  const topLevel = categoryRecords.items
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

/** Public product listing, cached per normalized public query. */
export async function getCatalogListing(
  query: CatalogQuery,
  locale: Locale = DEFAULT_LOCALE,
): Promise<CatalogListing> {
  const page = Number.isInteger(query.page) && (query.page ?? 0) > 0 ? query.page! : 1;
  const pageSize =
    Number.isInteger(query.pageSize) && (query.pageSize ?? 0) > 0
      ? Math.min(query.pageSize!, 100)
      : 12;
  const search = query.search?.trim().slice(0, 100) || undefined;

  const [categories, records] = await Promise.all([
    getCategoryRecords(locale),
    getProductRecords(locale, {
      categoryId: query.categoryId,
      search,
      page,
      pageSize,
    }),
  ]);
  const nameById = new Map(categories.items.map((category) => [category.id, category.name]));

  return {
    products: records.items.map(({ categoryId, ...product }) => ({
      ...product,
      categoryName: categoryId ? nameById.get(categoryId) : undefined,
    })),
    totalItems: records.totalItems,
    page,
    pageSize,
    catalogueAvailable: records.available,
  };
}

/** Public product detail. Every price and availability value comes from the API. */
export async function getProductDetailBySlug(
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<{ product?: ProductDetail; catalogueAvailable: boolean }> {
  'use cache';
  cacheLife('minutes');
  cacheTag('catalog-products');

  try {
    const [data, categories] = await Promise.all([
      apiFetch<{ product?: ApiProduct }>(
        `/catalog/products/${encodeURIComponent(slug)}`,
        { signal: AbortSignal.timeout(2500) },
        locale,
      ),
      getCategoryRecords(locale),
    ]);
    const raw = data.product;
    const id = String(raw?._id ?? raw?.id ?? '');
    const productSlug = raw?.slug ?? '';
    const name = raw ? productName(raw, locale) : '';
    if (!raw || !id || !productSlug || !name) {
      return { catalogueAvailable: true };
    }

    const images = (raw.images ?? [])
      .filter((image): image is ApiProductImage & { url: string } => Boolean(image.url))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((image) => ({
        url: image.url,
        alt:
          (locale === 'bn' ? (image.altBn ?? image.altEn) : (image.altEn ?? image.altBn)) ?? name,
      }));
    const categoryId = String(raw.categoryId ?? '');
    const category = categories.items.find((item) => item.id === categoryId);
    const variants = (raw.variants ?? []).flatMap((variant) => {
      const variantId = variant.id ?? '';
      if (
        !variantId ||
        !variant.size ||
        !variant.sizeCode ||
        typeof variant.pricePoisha !== 'number' ||
        !Number.isInteger(variant.pricePoisha) ||
        variant.pricePoisha < 1
      ) {
        return [];
      }
      const variantImages = (variant.images ?? [])
        .filter((image): image is ApiProductImage & { url: string } => Boolean(image.url))
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        .map((image) => ({
          url: image.url,
          alt:
            (locale === 'bn' ? (image.altBn ?? image.altEn) : (image.altEn ?? image.altBn)) ?? name,
        }));
      return [
        {
          id: variantId,
          size: variant.size,
          sizeCode: variant.sizeCode,
          colour:
            locale === 'bn'
              ? (variant.colourBn ?? variant.colourEn ?? '')
              : (variant.colourEn ?? variant.colourBn ?? ''),
          colourCode: variant.colourCode,
          pricePoisha: variant.pricePoisha,
          compareAtPoisha:
            typeof variant.compareAtPoisha === 'number' &&
            variant.compareAtPoisha > variant.pricePoisha
              ? variant.compareAtPoisha
              : undefined,
          isAvailable: variant.isAvailable === true,
          images: variantImages,
        },
      ];
    });
    const chartRows = raw.sizeChart?.rows ?? [];

    return {
      catalogueAvailable: true,
      product: {
        id,
        slug: productSlug,
        name,
        shortDescription:
          locale === 'bn'
            ? (raw.shortDescBn ?? raw.shortDescEn ?? '')
            : (raw.shortDescEn ?? raw.shortDescBn ?? ''),
        longDescription:
          locale === 'bn' ? (raw.longDescBn ?? raw.longDescEn) : (raw.longDescEn ?? raw.longDescBn),
        fabric: locale === 'bn' ? (raw.fabricBn ?? raw.fabricEn) : (raw.fabricEn ?? raw.fabricBn),
        care: locale === 'bn' ? (raw.careBn ?? raw.careEn) : (raw.careEn ?? raw.careBn),
        categoryName: category?.name,
        categorySlug: category?.slug,
        images,
        variants,
        sizeChart:
          raw.sizeChart?.unit && chartRows.length > 0
            ? {
                unit: raw.sizeChart.unit,
                rows: chartRows.flatMap((row) =>
                  row.sizeCode && row.valueBn
                    ? [
                        {
                          sizeCode: row.sizeCode,
                          label:
                            locale === 'bn'
                              ? (row.labelBn ?? row.labelEn ?? row.sizeCode)
                              : (row.labelEn ?? row.labelBn ?? row.sizeCode),
                          value:
                            locale === 'bn'
                              ? (row.valueBn ?? row.valueEn ?? '')
                              : (row.valueEn ?? row.valueBn ?? ''),
                        },
                      ]
                    : [],
                ),
              }
            : undefined,
      },
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return { catalogueAvailable: true };
    }
    return { catalogueAvailable: false };
  }
}
