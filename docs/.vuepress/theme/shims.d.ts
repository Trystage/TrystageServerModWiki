declare module 'virtual:wiki-index' {
  import type { WikiIndex } from './types'
  export const wikiIndex: WikiIndex
}

declare module 'virtual:wiki-sections' {
  import type { SectionConfigEntry } from './section-config'
  export const sectionEntries: SectionConfigEntry[]
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>
  export default component
}

declare module '*.css'
