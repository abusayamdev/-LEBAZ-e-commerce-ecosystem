'use client';

import Link from 'next/link';
import { Plus } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { adminFetch } from '@/lib/admin-api';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';
import { Button } from '@/components/ui/button';

type ProductStatus = 'draft' | 'published' | 'archived';

interface ProductItem {
  id: string;
  slug: string;
  nameBn: string;
  nameEn?: string;
  status: ProductStatus;
  variantCount: number;
}

const STATUS_LABEL: Record<ProductStatus, keyof ReturnType<typeof getDictionary>> = {
  draft: 'draft',
  published: 'published',
  archived: 'archived',
};

export function ProductsManage() {
  const dict = getDictionary(DEFAULT_LOCALE);
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'products'],
    queryFn: () =>
      adminFetch<{ items: ProductItem[]; totalItems: number }>('/admin/catalog/products'),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });

  const publish = useMutation({
    mutationFn: (id: string) =>
      adminFetch(`/admin/catalog/products/${id}/publish`, { method: 'POST' }),
    onSuccess: invalidate,
  });
  const archive = useMutation({
    mutationFn: (id: string) =>
      adminFetch(`/admin/catalog/products/${id}/archive`, { method: 'POST' }),
    onSuccess: invalidate,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">{dict.adminProducts}</h1>
        <Button asChild size="sm">
          <Link href="/admin/catalog/products/new">
            <Plus className="size-4" aria-hidden="true" />
            {dict.newProduct}
          </Link>
        </Button>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">{dict.loadingCatalogue}</p>}
      {error && <p className="text-sm text-destructive">{dict.loadErrorTitle}</p>}
      {data && data.items.length === 0 && (
        <p className="text-sm text-muted-foreground">{dict.noProducts}</p>
      )}

      {data && data.items.length > 0 && (
        <ul className="divide-y divide-border rounded-xl border border-border">
          {data.items.map((product) => (
            <li key={product.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <Link
                  href={`/admin/catalog/products/${product.id}`}
                  className="truncate font-medium hover:underline"
                >
                  {product.nameBn}
                </Link>
                <p className="truncate text-xs text-muted-foreground">
                  {product.nameEn ? `${product.nameEn} · ` : ''}
                  {product.slug} · {dict.variantCountLabel}: {product.variantCount}
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                {dict[STATUS_LABEL[product.status]]}
              </span>
              {product.status !== 'published' && (
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={publish.isPending}
                  onClick={() => publish.mutate(product.id)}
                >
                  {dict.publish}
                </Button>
              )}
              {product.status !== 'archived' && (
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={archive.isPending}
                  onClick={() => archive.mutate(product.id)}
                >
                  {dict.archive}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
