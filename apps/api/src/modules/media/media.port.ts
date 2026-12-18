/**
 * Media provider port (hexagonal boundary).
 *
 * Providers (ImgBB — AD-25) live behind this interface so routes/services
 * never talk to a provider SDK directly. The API key stays server-side; the
 * browser only ever receives resulting public URLs.
 */

export type MediaErrorCode = 'MEDIA_NOT_CONFIGURED' | 'MEDIA_UPLOAD_FAILED' | 'MEDIA_INVALID_IMAGE';

export class MediaError extends Error {
  constructor(
    readonly code: MediaErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'MediaError';
  }
}

export interface MediaUploadInput {
  buffer: Buffer;
  /** MIME type detected from the file signature, not the client header. */
  mimeType: string;
  filename: string;
}

export interface MediaUploadResult {
  providerId: string;
  /** Full-size public URL. */
  url: string;
  displayUrl: string;
  thumbUrl?: string;
  mediumUrl?: string;
  width?: number;
  height?: number;
  /**
   * Provider deletion token. Not persisted yet (retention/deletion policy
   * OD-17 OPEN) — surfaced for the future delete-propagation hook.
   */
  deleteUrl: string;
}

export interface MediaPort {
  uploadImage(input: MediaUploadInput): Promise<MediaUploadResult>;
}
