const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Buffer } = require('node:buffer');

const { sniffImageMime, MAX_IMAGE_UPLOAD_BYTES } = require('../dist/modules/media/image-type.js');
const { createImgbbAdapter } = require('../dist/modules/media/imgbb.adapter.js');
const { MediaError } = require('../dist/modules/media/media.port.js');

const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
const jpegBytes = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00]);
const gifBytes = Buffer.from('GIF89a\x00\x00', 'latin1');
const webpBytes = Buffer.concat([
  Buffer.from('RIFF', 'latin1'),
  Buffer.from([0x24, 0x00, 0x00, 0x00]),
  Buffer.from('WEBPVP8 ', 'latin1'),
]);

function imgbbPayload(overrides = {}) {
  return {
    success: true,
    status: 200,
    data: {
      id: 'abc123',
      url: 'https://i.ibb.co/full/a.png',
      display_url: 'https://i.ibb.co/display/a.png',
      thumb: { url: 'https://i.ibb.co/thumb/a.png' },
      medium: { url: 'https://i.ibb.co/medium/a.png' },
      width: '800',
      height: '600',
      delete_url: 'https://ibb.co/abc123/delete-token',
      ...overrides,
    },
  };
}

test('image sniffing accepts only supported formats', () => {
  assert.equal(sniffImageMime(pngBytes), 'image/png');
  assert.equal(sniffImageMime(jpegBytes), 'image/jpeg');
  assert.equal(sniffImageMime(gifBytes), 'image/gif');
  assert.equal(sniffImageMime(webpBytes), 'image/webp');
  assert.equal(sniffImageMime(Buffer.from('<svg></svg>')), null);
  assert.equal(sniffImageMime(Buffer.alloc(0)), null);
  assert.ok(MAX_IMAGE_UPLOAD_BYTES > 0);
});

test('imgbb adapter refuses to build without an API key', () => {
  assert.throws(
    () => createImgbbAdapter({ apiKey: '' }),
    (err) => err instanceof MediaError && err.code === 'MEDIA_NOT_CONFIGURED',
  );
});

test('imgbb adapter posts the image with the server-side key and maps the response', async () => {
  let capturedUrl;
  let capturedInit;
  const adapter = createImgbbAdapter({
    apiKey: 'test-key',
    fetchImpl: async (url, init) => {
      capturedUrl = String(url);
      capturedInit = init;
      return { ok: true, json: async () => imgbbPayload() };
    },
  });

  const result = await adapter.uploadImage({
    buffer: pngBytes,
    mimeType: 'image/png',
    filename: 'shirt.png',
  });

  assert.match(capturedUrl, /^https:\/\/api\.imgbb\.com\/1\/upload\?key=test-key$/);
  assert.equal(capturedInit.method, 'POST');
  assert.ok(capturedInit.body instanceof globalThis.FormData);
  assert.equal(capturedInit.body.get('image') instanceof globalThis.Blob, true);
  assert.equal(result.providerId, 'abc123');
  assert.equal(result.url, 'https://i.ibb.co/full/a.png');
  assert.equal(result.thumbUrl, 'https://i.ibb.co/thumb/a.png');
  assert.equal(result.width, 800);
  assert.equal(result.height, 600);
});

test('imgbb adapter fails closed on provider errors and malformed payloads', async () => {
  const rejected = createImgbbAdapter({
    apiKey: 'test-key',
    fetchImpl: async () => ({ ok: false, json: async () => ({ success: false }) }),
  });
  await assert.rejects(
    () => rejected.uploadImage({ buffer: pngBytes, mimeType: 'image/png', filename: 'a.png' }),
    (err) => err instanceof MediaError && err.code === 'MEDIA_UPLOAD_FAILED',
  );

  const networkDown = createImgbbAdapter({
    apiKey: 'test-key',
    fetchImpl: async () => {
      throw new Error('network down');
    },
  });
  await assert.rejects(
    () => networkDown.uploadImage({ buffer: pngBytes, mimeType: 'image/png', filename: 'a.png' }),
    (err) => err instanceof MediaError && err.code === 'MEDIA_UPLOAD_FAILED',
  );
});
