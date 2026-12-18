import express, { type Express } from 'express';

import type { Auth } from '../../lib/auth';
import { HttpError } from '../../lib/http-error';
import { makeRequirePermission } from '../../middleware/require-permission';
import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_UPLOAD_BYTES, sniffImageMime } from './image-type';
import { createMediaPortFromEnv } from './imgbb.adapter';
import { MediaError, type MediaPort } from './media.port';

const MAX_FILENAME_LENGTH = 100;

function sanitizeFilename(value: string | undefined): string {
  const cleaned = (value ?? '')
    .replace(/[^\w.-]+/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '')
    .slice(0, MAX_FILENAME_LENGTH);
  return cleaned || `image-${Date.now()}`;
}

function toHttpError(err: unknown): unknown {
  if (err instanceof MediaError) {
    if (err.code === 'MEDIA_NOT_CONFIGURED') {
      return new HttpError(503, err.code, 'Image hosting is not configured');
    }
    return new HttpError(502, err.code, 'Image upload failed');
  }
  return err;
}

/**
 * Media upload routes (AD-25): server-mediated ImgBB uploads.
 * The browser sends raw image bytes; the API validates the file signature and
 * proxies the upload with the server-held key. Clients receive only URLs.
 */
export function registerMediaRoutes(
  app: Express,
  auth: Auth,
  options: { media?: MediaPort | null } = {},
): void {
  const requireCatalogManage = makeRequirePermission(auth, 'catalog:manage');
  const media = options.media === undefined ? createMediaPortFromEnv() : options.media;

  app.post(
    '/admin/catalog/uploads',
    requireCatalogManage,
    express.raw({ type: [...ALLOWED_IMAGE_MIME_TYPES], limit: MAX_IMAGE_UPLOAD_BYTES }),
    async (req, res, next) => {
      try {
        if (!media) {
          throw new HttpError(503, 'MEDIA_NOT_CONFIGURED', 'Image hosting is not configured');
        }
        const body: unknown = req.body;
        if (!Buffer.isBuffer(body) || body.length === 0) {
          throw new HttpError(
            415,
            'UNSUPPORTED_MEDIA_TYPE',
            'Send a JPEG, PNG, WebP, or GIF image body',
          );
        }
        const mimeType = sniffImageMime(body);
        if (!mimeType) {
          throw new HttpError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Unsupported image format');
        }

        const headerName = req.headers['x-file-name'];
        const filename = sanitizeFilename(Array.isArray(headerName) ? headerName[0] : headerName);

        const uploaded = await media.uploadImage({ buffer: body, mimeType, filename });
        res.status(201).json({
          image: {
            providerId: uploaded.providerId,
            url: uploaded.url,
            displayUrl: uploaded.displayUrl,
            thumbUrl: uploaded.thumbUrl,
            mediumUrl: uploaded.mediumUrl,
            width: uploaded.width,
            height: uploaded.height,
          },
        });
      } catch (err) {
        next(toHttpError(err));
      }
    },
  );
}
