'use client';

import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { adminFetch } from '@/lib/admin-api';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';
import { Button } from '@/components/ui/button';
import { AdminField } from './admin-field';

interface CategoryItem {
  _id: string;
  nameBn: string;
  nameEn?: string;
  slug: string;
  isPublished?: boolean;
}

function useCategories() {
  return useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: () =>
      adminFetch<{ items: CategoryItem[]; totalItems: number }>('/admin/catalog/categories'),
  });
}

export function CategoriesManage() {
  const dict = getDictionary(DEFAULT_LOCALE);
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useCategories();

  const [nameBn, setNameBn] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [slug, setSlug] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: () =>
      adminFetch<{ category: CategoryItem }>('/admin/catalog/categories', {
        method: 'POST',
        body: JSON.stringify({ nameBn, nameEn: nameEn || undefined, slug }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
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
        <h2 className="text-sm font-semibold">{dict.newCategory}</h2>
        <AdminField
          id="cat-nameBn"
          label={dict.nameBnLabel}
          value={nameBn}
          onChange={setNameBn}
          required
        />
        <AdminField id="cat-nameEn" label={dict.nameEnLabel} value={nameEn} onChange={setNameEn} />
        <AdminField
          id="cat-slug"
          label={dict.slugLabel}
          value={slug}
          onChange={(v) => setSlug(v.toLowerCase().replace(/\s+/g, '-'))}
          placeholder="t-shirts"
          required
        />
        {message && <p className="text-sm text-muted-foreground">{message}</p>}
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? dict.saving : dict.save}
        </Button>
      </form>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold">{dict.adminCategories}</h2>
        {isLoading && <p className="text-sm text-muted-foreground">{dict.loadingCatalogue}</p>}
        {error && <p className="text-sm text-destructive">{dict.loadErrorTitle}</p>}
        {data && data.items.length === 0 && (
          <p className="text-sm text-muted-foreground">{dict.emptyList}</p>
        )}
        {data && data.items.length > 0 && (
          <ul className="divide-y divide-border rounded-xl border border-border">
            {data.items.map((category) => (
              <li key={category._id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{category.nameBn}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {category.nameEn ? `${category.nameEn} · ` : ''}
                    {category.slug}
                  </p>
                </div>
                {category.isPublished ? (
                  <span className="shrink-0 text-xs font-medium text-emerald-600">
                    {dict.published}
                  </span>
                ) : (
                  <span className="shrink-0 text-xs text-muted-foreground">{dict.draft}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
