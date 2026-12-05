import * as ImageManipulator from 'expo-image-manipulator';

const WIDTHS = [1024, 768, 512];
const MAX_BASE64_CHARS = 2_500_000;

/** Resize and re-encode as JPEG so uploads stay small (and EXIF/location data is dropped). */
export async function prepareImage(uri: string, width?: number): Promise<string> {
  for (const target of WIDTHS) {
    const actions = !width || width > target ? [{ resize: { width: target } }] : [];
    const out = await ImageManipulator.manipulateAsync(uri, actions, {
      compress: 0.7,
      format: ImageManipulator.SaveFormat.JPEG,
      base64: true,
    });
    if (out.base64 && out.base64.length <= MAX_BASE64_CHARS) return out.base64;
  }
  throw new Error('This image is too large to analyse. Try a different photo.');
}
