'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';

import { adminFetch, uploadAdminImage } from '@/lib/admin-api';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';
import { Button } from '@/components/ui/button';
import { AdminField, AdminTextarea } from './admin-field';

interface Option {
  _id: string;
  nameBn: string;
}

function selectClass() {
  return 'h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]';
}

export function ProductForm() {
  const dict = getDictionary(DEFAULT_LOCALE);
  const router = useRouter();

  const { data: categories } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: () => adminFetch<{ items: Option[] }>('/admin/catalog/categories'),
  });
  const { data: brands } = useQuery({
    queryKey: ['admin', 'brands'],
    queryFn: () => adminFetch<{ items: Option[] }>('/admin/catalog/brands'),
  });

  const [nameBn, setNameBn] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [slug, setSlug] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [shortDescBn, setShortDescBn] = useState('');
  const [shortDescEn, setShortDescEn] = useState('');
  const [images, setImages] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onFilesSelected(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;
    setUploadError(null);
    setUploading(true);
    try {
      for (const file of files) {
        const uploaded = await uploadAdminImage(file);
        setImages((current) =>
          current.trim() ? `${current.trim()}\n${uploaded.url}` : uploaded.url,
        );
      }
    } catch {
      setUploadError(dict.uploadError);
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!categoryId) {
      setError(dict.saveError);
      return;
    }
    const imageList = images
      .split(/\r?\n/)
      .map((url) => url.trim())
      .filter(Boolean)
      .map((url, index) => ({ url, sortOrder: index }));
    setSubmitting(true);
    try {
      const result = await adminFetch<{ product: { _id: string } }>('/admin/catalog/products', {
        method: 'POST',
        body: JSON.stringify({
          categoryId,
          brandId: brandId || undefined,
          slug,
          nameBn,
          nameEn: nameEn || undefined,
          shortDescBn,
          shortDescEn: shortDescEn || undefined,
          images: imageList,
        }),
      });
      router.push(`/admin/catalog/products/${result.product._id}`);
      router.refresh();
    } catch {
      setError(dict.saveError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="max-w-2xl space-y-4 rounded-xl border border-border bg-card p-4 sm:p-6"
    >
      <h1 className="text-lg font-semibold">{dict.createProduct}</h1>

      <AdminField
        id="p-nameBn"
        label={dict.nameBnLabel}
        value={nameBn}
        onChange={setNameBn}
        required
      />
      <AdminField id="p-nameEn" label={dict.nameEnLabel} value={nameEn} onChange={setNameEn} />
      <AdminField
        id="p-slug"
        label={dict.slugLabel}
        value={slug}
        onChange={(v) => setSlug(v.toLowerCase().replace(/\s+/g, '-'))}
        placeholder="white-cotton-shirt"
        required
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="p-category" className="block text-sm font-medium">
            {dict.categoryLabel}
          </label>
          <select
            id="p-category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            required
            className={selectClass()}
          >
            <option value="">{dict.categoryLabel}</option>
            {(categories?.items ?? []).map((category) => (
              <option key={category._id} value={category._id}>
                {category.nameBn}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="p-brand" className="block text-sm font-medium">
            {dict.brandLabel}
          </label>
          <select
            id="p-brand"
            value={brandId}
            onChange={(event) => setBrandId(event.target.value)}
            className={selectClass()}
          >
            <option value="">{dict.brandOptional}</option>
            {(brands?.items ?? []).map((brand) => (
              <option key={brand._id} value={brand._id}>
                {brand.nameBn}
              </option>
            ))}
          </select>
        </div>
      </div>

      <AdminTextarea
        id="p-shortBn"
        label={dict.shortDescBnLabel}
        value={shortDescBn}
        onChange={setShortDescBn}
        required
        rows={2}
      />
      <AdminTextarea
        id="p-shortEn"
        label={dict.shortDescEnLabel}
        value={shortDescEn}
        onChange={setShortDescEn}
        rows={2}
      />
      <AdminTextarea
        id="p-images"
        label={dict.imageUrlLabel}
        value={images}
        onChange={setImages}
        placeholder={'https://example.com/a.jpg\nhttps://example.com/b.jpg'}
        rows={3}
      />

      <div className="space-y-1.5">
        <label htmlFor="p-image-upload" className="block text-sm font-medium">
          {dict.uploadImageLabel}
        </label>
        <input
          id="p-image-upload"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          disabled={uploading}
          onChange={(event) => void onFilesSelected(event)}
          className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-secondary-foreground hover:file:bg-secondary/80 disabled:opacity-60"
        />
        {uploading && <p className="text-xs text-muted-foreground">{dict.uploading}</p>}
        {uploadError && (
          <p role="alert" className="text-xs text-destructive">
            {uploadError}
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={submitting}>
        {submitting ? dict.saving : dict.save}
      </Button>
    </form>
  );
}
