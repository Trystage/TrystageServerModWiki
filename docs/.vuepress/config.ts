import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { getDirname, path } from 'vuepress/utils'
import { buildWikiIndex } from './wiki-index'
import { wikiTheme } from './theme'
import { SITE } from './theme/site'

const __dirname = getDirname(import.meta.url)
const sourceDir = path.resolve(__dirname, '..')

const WIKI_VIRTUAL_ID = 'virtual:wiki-index'
const WIKI_RESOLVED_ID = '\0wiki-index-data'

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
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
  ],

  theme: wikiTheme(),
})
