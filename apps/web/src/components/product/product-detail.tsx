'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronRight, ImageIcon, PackageCheck } from 'lucide-react';

import type { ProductDetail as ProductDetailData } from '@/lib/catalog';
import { formatBdt } from '@/lib/format';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

export function ProductDetailView({ product }: { product: ProductDetailData }) {
  const dict = getDictionary(DEFAULT_LOCALE);
  const initialVariant =
    product.variants.find((variant) => variant.isAvailable) ?? product.variants[0];
  const [selectedVariantId, setSelectedVariantId] = useState(initialVariant?.id ?? '');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const selectedVariant = product.variants.find((variant) => variant.id === selectedVariantId);
  const gallery = [
    ...product.images,
    ...(selectedVariant?.images ?? []).filter(
      (variantImage) => !product.images.some((image) => image.url === variantImage.url),
    ),
  ];
  const activeImage = gallery[selectedImageIndex] ?? gallery[0];

  function selectVariant(variantId: string) {
    setSelectedVariantId(variantId);
    setSelectedImageIndex(0);
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-8 pt-4 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
      <nav
        aria-label={dict.breadcrumbs}
        className="mb-5 flex items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href="/" className="min-h-11 inline-flex items-center hover:text-foreground">
          {dict.home}
        </Link>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        {product.categorySlug ? (
          <Link
            href={`/category/${encodeURIComponent(product.categorySlug)}`}
            className="min-h-11 inline-flex items-center hover:text-foreground"
          >
            {product.categoryName ?? dict.categories}
          </Link>
        ) : (
          <Link href="/shop" className="min-h-11 inline-flex items-center hover:text-foreground">
            {dict.shop}
          </Link>
        )}
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <span className="truncate font-medium text-foreground" aria-current="page">
          {product.name}
        </span>
      </nav>

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(22rem,0.9fr)] lg:gap-12">
        <section aria-label={dict.productGallery} className="space-y-3">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-secondary/60 sm:rounded-3xl">
            {activeImage ? (
              // eslint-disable-next-line @next/next/no-img-element -- remote product media host is not configured in next.config; fixed aspect ratio prevents layout shift.
              <img
                src={activeImage.url}
                alt={activeImage.alt}
                fetchPriority="high"
                decoding="async"
                className="size-full object-cover"
              />
            ) : (
              <div className="grid size-full place-items-center text-muted-foreground">
                <ImageIcon className="size-10" aria-hidden="true" />
              </div>
            )}
            {selectedVariant && !selectedVariant.isAvailable && (
              <span className="absolute left-3 top-3 rounded-full bg-background/95 px-3 py-1 text-xs font-medium shadow-xs">
                {dict.unavailableNow}
              </span>
            )}
          </div>
          {gallery.length > 1 && (
            <ul className="flex gap-2 overflow-x-auto pb-1" aria-label={dict.productGallery}>
              {gallery.map((image, index) => (
                <li key={`${image.url}-${index}`} className="shrink-0">
                  <button
                    type="button"
                    aria-label={`${dict.productImage} ${index + 1}`}
                    aria-pressed={selectedImageIndex === index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`size-16 overflow-hidden rounded-lg border bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:size-[4.5rem] ${
                      selectedImageIndex === index ? 'border-foreground' : 'border-border'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- thumbnail uses the same configured remote media source. */}
                    <img src={image.url} alt="" loading="lazy" className="size-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-6 lg:pt-2">
          <div className="space-y-3">
            {product.categoryName && (
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                {product.categoryName}
              </p>
            )}
            <h1 className="text-2xl font-semibold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
              {product.name}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {product.shortDescription}
            </p>
            {selectedVariant && (
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pt-1">
                <span className="text-xl font-semibold">
                  {formatBdt(selectedVariant.pricePoisha, DEFAULT_LOCALE)}
                </span>
                {selectedVariant.compareAtPoisha !== undefined && (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatBdt(selectedVariant.compareAtPoisha, DEFAULT_LOCALE)}
                  </span>
                )}
              </div>
            )}
          </div>

          {product.variants.length > 0 ? (
            <fieldset className="space-y-3 border-t border-border/70 pt-5">
              <legend className="text-sm font-semibold">{dict.chooseVariant}</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {product.variants.map((variant) => {
                  const selected = variant.id === selectedVariantId;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => selectVariant(variant.id)}
                      className={`flex min-h-14 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        selected
                          ? 'border-foreground bg-secondary'
                          : 'border-border hover:bg-secondary/60'
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">
                          {variant.size} · {variant.colour}
                        </span>
                        <span
                          className={`mt-0.5 block text-[11px] ${
                            variant.isAvailable ? 'text-muted-foreground' : 'text-destructive'
                          }`}
                        >
                          {variant.isAvailable ? dict.availableNow : dict.unavailableNow}
                        </span>
                      </span>
                      {variant.colourCode && (
                        <span
                          aria-hidden="true"
                          className="size-5 shrink-0 rounded-full border border-border"
                          style={{ backgroundColor: variant.colourCode }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              {selectedVariant && (
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <PackageCheck className="size-4" aria-hidden="true" />
                  {dict.selectedOption}: {selectedVariant.size} · {selectedVariant.colour}
                </p>
              )}
            </fieldset>
          ) : (
            <p className="border-t border-border/70 pt-5 text-sm text-muted-foreground">
              {dict.unavailableNow}
            </p>
          )}

          {product.longDescription && (
            <section className="space-y-2 border-t border-border/70 pt-5">
              <h2 className="text-sm font-semibold">{dict.productDescription}</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {product.longDescription}
              </p>
            </section>
          )}

          {(product.fabric || product.care) && (
            <dl className="grid gap-3 border-t border-border/70 pt-5 text-sm sm:grid-cols-2">
              {product.fabric && (
                <div>
                  <dt className="font-semibold">{dict.fabricLabel}</dt>
                  <dd className="mt-1 text-muted-foreground">{product.fabric}</dd>
                </div>
              )}
              {product.care && (
                <div>
                  <dt className="font-semibold">{dict.careLabel}</dt>
                  <dd className="mt-1 text-muted-foreground">{product.care}</dd>
                </div>
              )}
            </dl>
          )}

          {product.sizeChart && (
            <section className="space-y-3 border-t border-border/70 pt-5">
              <h2 className="text-sm font-semibold">{dict.sizeChartLabel}</h2>
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[18rem] text-left text-sm">
                  <thead className="bg-secondary/60 text-xs text-muted-foreground">
                    <tr>
                      <th scope="col" className="px-3 py-2.5 font-medium">
                        {dict.sizeChartLabel}
                      </th>
                      <th scope="col" className="px-3 py-2.5 font-medium">
                        {dict.measurementLabel} ({product.sizeChart.unit})
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {product.sizeChart.rows.map((row) => (
                      <tr key={row.sizeCode}>
                        <th scope="row" className="px-3 py-2.5 font-medium">
                          {row.label}
                        </th>
                        <td className="px-3 py-2.5 text-muted-foreground">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </section>
      </div>
    </div>
  );
}
