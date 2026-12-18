import { z } from 'zod';

import { MediaError, type MediaPort, type MediaUploadResult } from './media.port';

/**
 * ImgBB API v1 adapter (AD-25).
 * Docs: https://api.imgbb.com/ — POST multipart/form-data with `key` + `image`.
 * The API key is passed only from server config; it is never logged or
 * returned to clients. Uploads default to no `expiration` (permanent until
 * deleted by the account owner); retention policy remains OPEN (OD-17).
 */

const IMGBB_UPLOAD_ENDPOINT = 'https://api.imgbb.com/1/upload';

const imgbbResponseSchema = z.object({
  success: z.literal(true),
  status: z.number(),
  data: z.object({
    id: z.string().min(1),
    url: z.url(),
    display_url: z.url(),
    thumb: z.object({ url: z.url() }).optional(),
    medium: z.object({ url: z.url() }).optional(),
    width: z.string().optional(),
    height: z.string().optional(),
    delete_url: z.url(),
  }),
});

export interface ImgbbAdapterOptions {
  apiKey: string;
  endpoint?: string;
  timeoutMs?: number;
  /** Injectable for tests; defaults to global fetch. */
  fetchImpl?: typeof fetch;
}

function toDimension(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

export function createImgbbAdapter(options: ImgbbAdapterOptions): MediaPort {
  const { apiKey, endpoint = IMGBB_UPLOAD_ENDPOINT, timeoutMs = 15_000 } = options;
  if (!apiKey) {
    throw new MediaError('MEDIA_NOT_CONFIGURED', 'ImgBB API key is not configured');
  }
  const fetchImpl = options.fetchImpl ?? fetch;

  return {
    async uploadImage({ buffer, mimeType, filename }): Promise<MediaUploadResult> {
      const form = new FormData();
      form.append('image', new Blob([new Uint8Array(buffer)], { type: mimeType }), filename);
      // `name` is display metadata only; ImgBB derives it from the filename too.
      form.append('name', filename.replace(/\.[^.]+$/, '').slice(0, 100));

      let response: Response;
      try {
        response = await fetchImpl(`${endpoint}?key=${encodeURIComponent(apiKey)}`, {
          method: 'POST',
          body: form,
          signal: AbortSignal.timeout(timeoutMs),
        });
      } catch {
        throw new MediaError('MEDIA_UPLOAD_FAILED', 'Image host request failed');
      }

      const payload: unknown = await response.json().catch(() => null);
      const parsed = imgbbResponseSchema.safeParse(payload);
      if (!response.ok || !parsed.success) {
        throw new MediaError('MEDIA_UPLOAD_FAILED', 'Image host rejected the upload');
      }

      const data = parsed.data.data;
      return {
        providerId: data.id,
        url: data.url,
        displayUrl: data.display_url,
        thumbUrl: data.thumb?.url,
        mediumUrl: data.medium?.url,
        width: toDimension(data.width),
        height: toDimension(data.height),
        deleteUrl: data.delete_url,
      };
    },
  };
}

/** Build the media port from env; null when no provider key is configured (fail closed). */
export function createMediaPortFromEnv(source: NodeJS.ProcessEnv = process.env): MediaPort | null {
  const apiKey = source.IMGBB_API_KEY?.trim();
  if (!apiKey) return null;
  return createImgbbAdapter({ apiKey });
}
