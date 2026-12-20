import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { getDirname, path } from 'vuepress/utils'
import { scanSections } from './sections.server'
import { buildWikiIndex } from './wiki-index'
import { wikiTheme } from './theme'
import { SITE } from './site-info'

const __dirname = getDirname(import.meta.url)
const sourceDir = path.resolve(__dirname, '..')

const WIKI_VIRTUAL_ID = 'virtual:wiki-index'
const WIKI_RESOLVED_ID = '\0wiki-index-data'

const SECTIONS_VIRTUAL_ID = 'virtual:wiki-sections'
const SECTIONS_RESOLVED_ID = '\0wiki-sections-data'

export default defineUserConfig({
  lang: SITE.lang,
  title: SITE.title,
  description: SITE.description,
  source: sourceDir,
  base: '/',

  bundler: viteBundler({
    viteOptions: {
      plugins: [
        {
          name: 'wiki-index-virtual-module',
          resolveId(id: string) {
            if (id === WIKI_VIRTUAL_ID) return WIKI_RESOLVED_ID
          },
          load(id: string) {
            if (id !== WIKI_RESOLVED_ID) return
            const index = buildWikiIndex(sourceDir)
            return `export const wikiIndex = ${JSON.stringify(index)};`
          },
        },
        {
          name: 'wiki-sections-virtual-module',
          resolveId(id: string) {
            if (id === SECTIONS_VIRTUAL_ID) return SECTIONS_RESOLVED_ID
          },
          load(id: string) {
            if (id !== SECTIONS_RESOLVED_ID) return
            // Folders under `docs/` are the source of truth; each may carry a
            // `config.json` that overrides its name, index, description, etc.
            const entries = scanSections(sourceDir)
            return `export const sectionEntries = ${JSON.stringify(entries)};`
          },
        },
      ],
    },
  }),

  head: [
    [
      'meta',
      { name: 'theme-color', content: '#f1f4f8', media: '(prefers-color-scheme: light)' },
    ],
    [
      'meta',
      { name: 'theme-color', content: '#000000', media: '(prefers-color-scheme: dark)' },
    ],
    [
      'link',
      {
        rel: 'icon',
        type: 'image/svg+xml',
        href: 'https://assets.trystage.cn/T-icon-light.svg',
      },
    ],
  ],

  theme: wikiTheme(),
})
