'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { adminFetch } from '@/lib/admin-api';
import { formatBdt } from '@/lib/format';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';
import { Button } from '@/components/ui/button';
import { AdminField } from './admin-field';

interface VariantItem {
  id: string;
  sku: string;
  size: string;
  colourBn: string;
  colourEn?: string;
  pricePoisha: number;
  availableQty: number;
  status: string;
}

interface AdminProduct {
  id: string;
  nameBn: string;
  nameEn?: string;
  slug: string;
  status: string;
  variantCount: number;
  variants: VariantItem[];
}

function takaToPoisha(value: string): number | null {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100);
}

export function ProductVariants({ productId }: { productId: string }) {
  const dict = getDictionary(DEFAULT_LOCALE);
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'product', productId],
    queryFn: () => adminFetch<{ product: AdminProduct }>(`/admin/catalog/products/${productId}`),
  });

  const [sku, setSku] = useState('');
  const [size, setSize] = useState('');
  const [sizeCode, setSizeCode] = useState('');
  const [colourBn, setColourBn] = useState('');
  const [colourEn, setColourEn] = useState('');
  const [colourKey, setColourKey] = useState('');
  const [colourCode, setColourCode] = useState('');
  const [price, setPrice] = useState('');
  const [compareAt, setCompareAt] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: () => {
      const pricePoisha = takaToPoisha(price);
      if (!pricePoisha) throw new Error('invalid price');
      const compareAtPoisha = compareAt ? takaToPoisha(compareAt) : undefined;
      return adminFetch<{ variant: VariantItem }>(`/admin/catalog/products/${productId}/variants`, {
        method: 'POST',
        body: JSON.stringify({
          sku,
          size,
          sizeCode,
          colourBn,
          colourEn: colourEn || undefined,
          colourKey,
          colourCode: colourCode || undefined,
          pricePoisha,
          compareAtPoisha,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'product', productId] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      setSku('');
      setSize('');
      setSizeCode('');
      setColourBn('');
      setColourEn('');
      setColourKey('');
      setColourCode('');
      setPrice('');
      setCompareAt('');
      setMessage(dict.saveSuccess);
    },
    onError: () => setMessage(dict.saveError),
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    createMutation.mutate();
  }

  const product = data?.product;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold">
            {product?.nameBn ?? dict.adminProducts}
          </h1>
          {product && (
            <p className="truncate text-sm text-muted-foreground">
              {product.slug} · {dict.variantCountLabel}: {product.variantCount}
            </p>
          )}
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/catalog/products">{dict.backToProducts}</Link>
        </Button>
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5"
      >
        <h2 className="text-sm font-semibold">{dict.addVariant}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <AdminField id="v-sku" label={dict.skuLabel} value={sku} onChange={setSku} required />
          <AdminField id="v-size" label={dict.sizeLabel} value={size} onChange={setSize} required />
          <AdminField
            id="v-sizeCode"
            label={dict.sizeCodeLabel}
            value={sizeCode}
            onChange={setSizeCode}
            required
          />
          <AdminField
            id="v-colourBn"
            label={dict.colourBnLabel}
            value={colourBn}
            onChange={setColourBn}
            required
          />
          <AdminField
            id="v-colourEn"
            label={dict.colourEnLabel}
            value={colourEn}
            onChange={(v) => {
              setColourEn(v);
              setColourKey(v.toLowerCase().replace(/\s+/g, '-'));
            }}
          />
          <AdminField
            id="v-colourKey"
            label={dict.colourKeyLabel}
            value={colourKey}
            onChange={setColourKey}
            required
          />
          <AdminField
            id="v-colourCode"
            label={dict.colourCodeLabel}
            value={colourCode}
            onChange={setColourCode}
            placeholder="#ffffff"
          />
          <AdminField
            id="v-price"
            label={dict.priceLabel}
            value={price}
            onChange={setPrice}
            type="number"
            required
          />
          <AdminField
            id="v-compareAt"
            label={dict.compareAtLabel}
            value={compareAt}
            onChange={setCompareAt}
            type="number"
          />
        </div>
        {message && <p className="text-sm text-muted-foreground">{message}</p>}
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? dict.saving : dict.addVariant}
        </Button>
      </form>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold">{dict.variantCountLabel}</h2>
        {isLoading && <p className="text-sm text-muted-foreground">{dict.loadingCatalogue}</p>}
        {error && <p className="text-sm text-destructive">{dict.loadErrorTitle}</p>}
        {product && product.variants.length === 0 && (
          <p className="text-sm text-muted-foreground">{dict.emptyList}</p>
        )}
        {product && product.variants.length > 0 && (
          <ul className="divide-y divide-border rounded-xl border border-border">
            {product.variants.map((variant) => (
              <li
                key={variant.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-medium">
                    {variant.size} · {variant.colourBn}
                  </p>
                  <p className="text-xs text-muted-foreground">{variant.sku}</p>
                </div>
                <div className="text-right text-sm">
                  <p className="font-medium">{formatBdt(variant.pricePoisha, DEFAULT_LOCALE)}</p>
                  <p className="text-xs text-muted-foreground">
                    {dict.stockLabel}: {variant.availableQty}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
