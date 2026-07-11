import type {} from './index';
/**
 * Register a font FILE at runtime (node path, URL, ArrayBuffer, or bytes).
 * Needs the optional peer `opentype.js`. With embed: true the face travels
 * inside SVG output as a data URI @font-face.
 */
export function registerFontFile(name: string, source: string | ArrayBuffer | Uint8Array, opts?: {
  embed?: boolean; family?: string | null;
}): Promise<{ name: string; family: string; glyphs: number }>;
