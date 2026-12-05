/** Server-side validation of the uploaded image. Never trust the client. */

export const MAX_BASE64_CHARS = 3_000_000; // ~2.2 MB decoded; Vercel's own body limit is 4.5 MB
const BASE64_RE = /^[A-Za-z0-9+/]+={0,2}$/;
const DATA_URL_RE = /^data:(image\/[a-z+.-]+);base64,/i;

export type SupportedMime = 'image/jpeg' | 'image/png' | 'image/webp';

export type ImageCheck =
  | { ok: true; mime: SupportedMime; data: string }
  | { ok: false; reason: string };

function sniffMime(bytes: Buffer): SupportedMime | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (bytes.length >= 12 && bytes.subarray(0, 4).toString('ascii') === 'RIFF' && bytes.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  return null;
}

export function validateImage(input: unknown): ImageCheck {
  if (typeof input !== 'string' || input.length === 0) return { ok: false, reason: 'Image is required.' };
  if (input.length > MAX_BASE64_CHARS) return { ok: false, reason: 'Image is too large.' };

  const prefix = DATA_URL_RE.exec(input);
  const data = prefix ? input.slice(prefix[0].length) : input;

  if (data.length % 4 === 1 || !BASE64_RE.test(data)) return { ok: false, reason: 'Image is not valid base64.' };

  // The real type comes from the file's magic bytes, not from what the client claims.
  const mime = sniffMime(Buffer.from(data.slice(0, 32), 'base64'));
  if (!mime) return { ok: false, reason: 'Only JPEG, PNG or WebP images are supported.' };

  return { ok: true, mime, data };
}
