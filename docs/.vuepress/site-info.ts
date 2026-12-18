/**
 * Static site metadata. Kept apart from `theme/site.ts` so Node code (config,
 * index generator) can import it without pulling in the `virtual:wiki-sections`
 * module that only exists inside the Vite bundle.
 */
export const SITE = {
  name: 'TrystageServer',
  title: 'TrystageServer Wiki',
  subtitle: '服务器百科',
  description:
    'TrystageServer 服务器百科 — 模组服务器、TSMP 与 2B2T 的机制、配方与物品文档。',
  lang: 'zh-CN',
} as const
