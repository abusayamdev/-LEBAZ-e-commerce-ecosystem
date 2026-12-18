'use client';

import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { adminFetch } from '@/lib/admin-api';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';
import { Button } from '@/components/ui/button';
import { AdminField } from './admin-field';

interface BrandItem {
  _id: string;
  nameBn: string;
  nameEn?: string;
  slug: string;
}

export function BrandsManage() {
  const dict = getDictionary(DEFAULT_LOCALE);
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'brands'],
    queryFn: () => adminFetch<{ items: BrandItem[]; totalItems: number }>('/admin/catalog/brands'),
  });

  const [nameBn, setNameBn] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [slug, setSlug] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: () =>
      adminFetch<{ brand: BrandItem }>('/admin/catalog/brands', {
        method: 'POST',
        body: JSON.stringify({ nameBn, nameEn: nameEn || undefined, slug }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'brands'] });
      setNameBn('');
      setNameEn('');
      setSlug('');
      setMessage(dict.saveSuccess);
    },
    onError: () => setMessage(dict.saveError),
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    createMutation.mutate();
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5"
      >
        <h2 className="text-sm font-semibold">{dict.newBrand}</h2>
        <AdminField
          id="brand-nameBn"
          label={dict.nameBnLabel}
          value={nameBn}
          onChange={setNameBn}
          required
        />
        <AdminField
          id="brand-nameEn"
          label={dict.nameEnLabel}
          value={nameEn}
          onChange={setNameEn}
        />
        <AdminField
          id="brand-slug"
          label={dict.slugLabel}
          value={slug}
          onChange={(v) => setSlug(v.toLowerCase().replace(/\s+/g, '-'))}
          placeholder="nike"
          required
        />
        {message && <p className="text-sm text-muted-foreground">{message}</p>}
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? dict.saving : dict.save}
        </Button>
      </form>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold">{dict.adminBrands}</h2>
        {isLoading && <p className="text-sm text-muted-foreground">{dict.loadingCatalogue}</p>}
        {error && <p className="text-sm text-destructive">{dict.loadErrorTitle}</p>}
        {data && data.items.length === 0 && (
          <p className="text-sm text-muted-foreground">{dict.emptyList}</p>
        )}
        {data && data.items.length > 0 && (
          <ul className="divide-y divide-border rounded-xl border border-border">
            {data.items.map((brand) => (
              <li key={brand._id} className="px-4 py-3">
                <p className="font-medium">{brand.nameBn}</p>
                <p className="text-xs text-muted-foreground">
                  {brand.nameEn ? `${brand.nameEn} · ` : ''}
                  {brand.slug}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
