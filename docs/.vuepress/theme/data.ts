import type { WikiIndex } from './types'

// The index is generated in Node (see config.ts) and exposed through the
// `virtual:wiki-index` Vite module, so client, SSR and dev all share it.
export { wikiIndex } from 'virtual:wiki-index'
export type { WikiIndex }
