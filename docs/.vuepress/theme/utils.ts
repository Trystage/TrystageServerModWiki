/**
 * Image resolution for index-driven components.
 *
 * VuePress bundles markdown images into hashed assets, so a raw `/2B2T/img/x.png`
 * string would 404 in a production build. Vite's glob import gives us the same
 * emitted URLs for all wiki images, keyed by their source path.
 */
const IMAGE_MODULES = import.meta.glob(
  ['../../2B2T/img/*.png', '../../Modding/img/*.png'],
  { eager: true, query: '?url', import: 'default' },
) as Record<string, string>

function lookup(section: '2B2T' | 'Modding', file: string): string | undefined {
  const entry = Object.entries(IMAGE_MODULES).find(([key]) =>
    key.endsWith(`/${section}/img/${file}`),
  )
  return entry?.[1]
}

/**
 * Accepts either markdown-relative paths (`../img/x.png`) or public-style paths
 * (`/2B2T/img/x.png`, `/Modding/img/x.png`) and returns the emitted asset URL.
 */
export function resolveImagePath(value: string): string {
  if (!value) return ''
  const file = value.split('/').pop() ?? ''
  if (!file) return value

  if (value.includes('Modding')) return lookup('Modding', file) ?? value
  if (value.includes('2B2T') || value.startsWith('../img/')) {
    return lookup('2B2T', file) ?? value
  }
  return value
}

export function pad2(value: number): string {
  return String(value).padStart(2, '0')
}
