export type SectionKey = 'home' | 'modding' | 'tsmp' | '2b2t'

export interface RecipeIngredient {
  name: string
  count?: number
}

export interface IndexedItem {
  /** Stable number in the item catalogue, starting from 1 */
  number: number
  /** Route path of the item page */
  path: string
  /** File slug, e.g. hardened-diamond-sword */
  slug: string
  title: string
  description: string
  category: string
  categoryEn: string
  effects: string[]
  recipe: RecipeIngredient[]
  image: string
  flavor: string
  trim: string
}

export interface IndexedHeading {
  level: number
  text: string
}

export interface DocEntry {
  path: string
  title: string
  description: string
  section: SectionKey
  sectionLabel: string
  kicker: string
  docNo: string
  headings: IndexedHeading[]
  /** Plain-text haystack used by the client-side search */
  search: string
  readingTime: number
  isItem: boolean
  itemNumber: number | null
}

export interface SectionSummary {
  key: Exclude<SectionKey, 'home'>
  label: string
  code: string
  count: number
}

export interface WikiIndex {
  entries: DocEntry[]
  items: IndexedItem[]
  sections: SectionSummary[]
  documentCount: number
  itemCount: number
}

export {}
