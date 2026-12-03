/**
 * Asset registry.
 *
 * The catalog JSON references images/icons by *key* (file name without extension).
 * Every file under `src/assets/icons` and `src/assets/images` is picked up here at
 * build time, so replacing a placeholder is as simple as dropping in a file with
 * the same name — `.svg`, `.png`, `.jpg`, `.webp` and `.avif` are all supported.
 * If two files share a key, raster formats win over the SVG placeholder.
 */

const modules = import.meta.glob<string>(
  ['./icons/**/*.{svg,png,jpg,jpeg,webp,avif}', './images/**/*.{svg,png,jpg,jpeg,webp,avif}'],
  { eager: true, query: '?url', import: 'default' },
);

const PRIORITY: Record<string, number> = { svg: 0, png: 1, jpg: 1, jpeg: 1, webp: 2, avif: 2 };

const registry = new Map<string, { url: string; priority: number }>();

for (const [path, url] of Object.entries(modules)) {
  const fileName = path.split('/').pop() ?? '';
  const dot = fileName.lastIndexOf('.');
  const key = fileName.slice(0, dot);
  const priority = PRIORITY[fileName.slice(dot + 1).toLowerCase()] ?? 0;
  const existing = registry.get(key);
  if (!existing || priority > existing.priority) registry.set(key, { url, priority });
}

const FALLBACK_URL =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="6" fill="#EEF2FD"/><path d="M12 27l6-7 4 5 3-3 4 5" fill="none" stroke="#A7A9B8" stroke-width="2"/><circle cx="26" cy="14" r="2.5" fill="#A7A9B8"/></svg>',
  );

/** Resolve an asset key to a URL, falling back to a neutral placeholder. */
export const getAssetUrl = (key: string | undefined): string =>
  (key && registry.get(key)?.url) || FALLBACK_URL;
