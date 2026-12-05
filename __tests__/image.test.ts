import { MAX_BASE64_CHARS, validateImage } from '../lib/server/image';

const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(32)]).toString('base64');
const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32)]).toString('base64');
const webp = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP'), Buffer.alloc(16)]).toString('base64');

describe('validateImage', () => {
  it('accepts jpeg, png and webp by magic bytes', () => {
    expect(validateImage(jpeg)).toMatchObject({ ok: true, mime: 'image/jpeg' });
    expect(validateImage(png)).toMatchObject({ ok: true, mime: 'image/png' });
    expect(validateImage(webp)).toMatchObject({ ok: true, mime: 'image/webp' });
  });

  it('strips a data URL prefix and ignores the claimed type', () => {
    const r = validateImage(`data:image/png;base64,${jpeg}`);
    expect(r).toMatchObject({ ok: true, mime: 'image/jpeg', data: jpeg });
  });

  it('rejects non-strings and empty input', () => {
    expect(validateImage(undefined).ok).toBe(false);
    expect(validateImage(123).ok).toBe(false);
    expect(validateImage('').ok).toBe(false);
  });

  it('rejects invalid base64', () => {
    expect(validateImage('not base64 !!!').ok).toBe(false);
  });

  it('rejects files that are not images (e.g. a script)', () => {
    expect(validateImage(Buffer.from('<script>alert(1)</script>').toString('base64')).ok).toBe(false);
  });

  it('rejects oversized input', () => {
    expect(validateImage('A'.repeat(MAX_BASE64_CHARS + 1)).ok).toBe(false);
  });
});
