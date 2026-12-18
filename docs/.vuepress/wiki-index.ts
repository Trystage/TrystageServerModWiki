import fs from 'node:fs'
import path from 'node:path'
import { parse as parseYaml } from 'yaml'
import {
  SECTIONS,
  SECTION_LIST,
  flattenSidebarLinks,
  getSectionKey,
  getSidebarGroups,
  isSamePath,
} from './theme/site'
import type {
  DocEntry,
  IndexedHeading,
  IndexedItem,
  RecipeIngredient,
  SectionKey,
  SectionSummary,
  WikiIndex,
} from './theme/types'

interface ParsedFile {
  fm: Record<string, unknown>
  body: string
}

interface RawDoc {
  rel: string
  routePath: string
  fm: Record<string, unknown>
  body: string
  title: string
  description: string
  headings: IndexedHeading[]
  plain: string
  section: SectionKey
  isItem: boolean
}

function parseFrontmatter(raw: string): ParsedFile {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  if (!match) return { fm: {}, body: raw }

  let fm: Record<string, unknown> = {}
  try {
    const parsed = parseYaml(match[1])
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      fm = parsed as Record<string, unknown>
    }
  } catch (error) {
    console.warn(`[wiki-index] Failed to parse frontmatter: ${String(error)}`)
  }
  return { fm, body: raw.slice(match[0].length) }
}

function toRoutePath(rel: string): string {
  if (rel === 'README.md') return '/'
  if (rel.endsWith('/README.md')) return `/${rel.slice(0, -'README.md'.length)}`
  return `/${rel.replace(/\.md$/i, '.html')}`
}

function collectMarkdownFiles(dir: string, base = ''): string[] {
  const out: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    const child = base ? `${base}/${entry.name}` : entry.name
    if (entry.isDirectory()) out.push(...collectMarkdownFiles(path.join(dir, entry.name), child))
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) out.push(child)
  }
  return out
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function parseHeadings(body: string): IndexedHeading[] {
  const headings: IndexedHeading[] = []
  let inFence = false
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence
      continue
    }
    if (inFence) continue
    const match = line.match(/^(#{2,3})\s+(.+?)\s*#*\s*$/)
    if (match) {
      const text = stripInlineMarkdown(match[2])
      if (text) headings.push({ level: match[1].length, text })
    }
  }
  return headings
}

function toPlainText(markdown: string): string {
  return stripInlineMarkdown(
    markdown
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/~~~[\s\S]*?~~~/g, ' ')
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/^\s*[-*+]\s+/gm, '')
      .replace(/^\s*\d+\.\s+/gm, '')
      .replace(/^\s*>\s?/gm, '')
      .replace(/^---+$/gm, ' ')
      .replace(/[|]/g, ' ')
      .replace(/[#>*_`~]/g, ' '),
  )
}

function parseList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => (typeof item === 'string' || typeof item === 'number' ? String(item) : ''))
    .filter(Boolean)
}

function parseRecipe(value: unknown): RecipeIngredient[] {
  if (!Array.isArray(value)) return []
  const recipe: RecipeIngredient[] = []
  for (const raw of value) {
    if (typeof raw === 'string') {
      const match = raw.match(/^(.*?)\s*[x×]\s*(\d+)\s*$/i)
      if (match) recipe.push({ name: match[1].trim(), count: Number(match[2]) })
      else recipe.push({ name: raw.trim() })
    } else if (raw && typeof raw === 'object') {
      const item = raw as Record<string, unknown>
      if (item.name == null) continue
      const count = Number(item.count)
      recipe.push({ name: String(item.name), count: Number.isFinite(count) ? count : undefined })
    }
  }
  return recipe
}

function estimateReadingTime(text: string): number {
  const cjk = (text.match(/[\u3400-\u9fff]/g) ?? []).length
  const words = (text.match(/[A-Za-z0-9]+/g) ?? []).length
  return Math.max(1, Math.ceil(cjk / 360 + words / 220))
}

function asString(value: unknown, fallback = ''): string {
  return value == null ? fallback : String(value).trim()
}

function headingSearchText(fm: Record<string, unknown>, body: string, headings: IndexedHeading[]): string {
  const effects = parseList(fm.effects)
  const recipe = parseRecipe(fm.recipe)
  const extra = [
    asString(fm.title),
    asString(fm.description),
    asString(fm.category),
    asString(fm.categoryEn),
    asString(fm.flavor),
    asString(fm.trim),
    asString(fm.kicker),
    ...effects,
    ...recipe.map((item) => `${item.name} ${item.count ?? ''}`),
  ]
  return [extra.join(' '), headings.map((h) => h.text).join(' '), toPlainText(body)]
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function buildRawDoc(sourceDir: string, rel: string): RawDoc {
  const raw = fs.readFileSync(path.join(sourceDir, rel), 'utf8')
  const { fm, body } = parseFrontmatter(raw)
  const routePath = toRoutePath(rel)

  const bodyHeading = body.match(/^\s*#\s+(.+?)\s*#*\s*$/m)
  const title = asString(fm.title) || (bodyHeading ? stripInlineMarkdown(bodyHeading[1]) : '') || rel
  const headings = parseHeadings(body)
  const plain = toPlainText(body)
  const description = asString(fm.description) || plain.slice(0, 80)
  const section = getSectionKey(routePath)

  return {
    rel,
    routePath,
    fm,
    body,
    title,
    description,
    headings,
    plain,
    section,
    isItem: fm.pageKind === 'item',
  }
}

function docOrder(section: SectionKey): Map<string, number> {
  const order = new Map<string, number>()
  if (section === 'home') {
    order.set('/', 0)
    return order
  }
  const info = SECTIONS[section]
  const links = flattenSidebarLinks(getSidebarGroups(info.href))
  let cursor = 0
  for (const link of links) {
    if (link.link) order.set(normalizeForMap(link.link), cursor++)
  }
  return order
}

function normalizeForMap(value: string): string {
  return value
    .replace(/\/index\.html$/, '/')
    .replace(/\.html$/, '')
    .replace(/\/+$/, '') || '/'
}

function sortDocs(docs: RawDoc[]): RawDoc[] {
  const sectionRank: Record<SectionKey, number> = { home: 0, modding: 1, tsmp: 2, '2b2t': 3 }
  const maps = new Map<SectionKey, Map<string, number>>()
  for (const section of ['home', 'modding', 'tsmp', '2b2t'] as SectionKey[]) {
    maps.set(section, docOrder(section))
  }

  return [...docs].sort((a, b) => {
    if (a.section !== b.section) return sectionRank[a.section] - sectionRank[b.section]
    const map = maps.get(a.section)!
    const aKey = normalizeForMap(a.routePath)
    const bKey = normalizeForMap(b.routePath)
    const aOrder = map.get(aKey) ?? Number.MAX_SAFE_INTEGER
    const bOrder = map.get(bKey) ?? Number.MAX_SAFE_INTEGER
    if (aOrder !== bOrder) return aOrder - bOrder
    return a.rel.localeCompare(b.rel)
  })
}

export function buildWikiIndex(sourceDir: string): WikiIndex {
  const files = collectMarkdownFiles(sourceDir).sort()
  const rawDocs = files.map((rel) => buildRawDoc(sourceDir, rel))

  // Item numbers come from frontmatter `order`, falling back to title order.
  const itemCandidates = rawDocs
    .filter((doc) => doc.isItem)
    .sort((a, b) => {
      const aOrder = Number(a.fm.order)
      const bOrder = Number(b.fm.order)
      const aHas = Number.isFinite(aOrder)
      const bHas = Number.isFinite(bOrder)
      if (aHas && bHas && aOrder !== bOrder) return aOrder - bOrder
      if (aHas !== bHas) return aHas ? -1 : 1
      return a.title.localeCompare(b.title, 'zh-Hans-CN')
    })

  const itemNumberByPath = new Map<string, number>()
  const items: IndexedItem[] = itemCandidates.map((doc, index) => {
    const number = index + 1
    itemNumberByPath.set(normalizeForMap(doc.routePath), number)
    const fm = doc.fm
    return {
      number,
      path: doc.routePath,
      slug: path.basename(doc.rel, path.extname(doc.rel)),
      title: doc.title,
      description: doc.description,
      category: asString(fm.category, '特殊物品'),
      categoryEn: asString(fm.categoryEn, 'ITEMS'),
      effects: parseList(fm.effects),
      recipe: parseRecipe(fm.recipe),
      image: asString(fm.image),
      flavor: asString(fm.flavor),
      trim: asString(fm.trim),
    }
  })

  const sortedDocs = sortDocs(rawDocs)
  const docsPerSection = new Map<SectionKey, number>()

  const entries: DocEntry[] = sortedDocs.map((doc) => {
    const next = (docsPerSection.get(doc.section) ?? 0) + 1
    docsPerSection.set(doc.section, next)

    const info = doc.section === 'home' ? null : SECTIONS[doc.section]
    const docNo =
      doc.section === 'home'
        ? 'HOME'
        : `${info!.code}-${String(next).padStart(2, '0')}`
    const search = headingSearchText(doc.fm, doc.body, doc.headings)
    const bodyReading = toPlainText(doc.body)

    return {
      path: doc.routePath,
      title: doc.title,
      description: doc.description,
      section: doc.section,
      sectionLabel: info ? info.label : '首页',
      kicker: asString(doc.fm.kicker) || (info ? info.kicker : '首页'),
      docNo,
      headings: doc.headings,
      search,
      readingTime: estimateReadingTime(`${search} ${bodyReading}`),
      isItem: doc.isItem,
      itemNumber: itemNumberByPath.get(normalizeForMap(doc.routePath)) ?? null,
    }
  })

  const sections: SectionSummary[] = SECTION_LIST.map((section) => ({
    key: section.key,
    label: section.label,
    code: section.code,
    count: entries.filter((entry) => entry.section === section.key).length,
  }))

  const documentCount = sections.reduce((total, section) => total + section.count, 0)

  return {
    entries,
    items,
    sections,
    documentCount,
    itemCount: items.length,
  }
}

// Kept for callers that want a cheap lookup without importing client helpers.
export function findEntry(index: WikiIndex, path: string): DocEntry | undefined {
  return index.entries.find((entry) => isSamePath(entry.path, path))
}
