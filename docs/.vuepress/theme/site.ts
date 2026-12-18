import type { SectionKey } from './types'
import type { SectionInfo, SidebarGroup, SidebarLink } from './section-config'
import { loadSections } from './sections'

export type { QuickLink, SectionConfigFile, SectionConfigEntry, SectionInfo, SidebarGroup, SidebarLink } from './section-config'
export { SITE } from '../site-info'

export const SECTION_LIST: SectionInfo[] = loadSections()

export const SECTIONS: Record<string, SectionInfo> = Object.fromEntries(
  SECTION_LIST.map((section) => [section.key, section]),
)

export const NAV_LINKS = SECTION_LIST.map((section) => ({
  index: section.index,
  code: section.code,
  label: section.shortLabel,
  href: section.href,
  key: section.key,
}))

function homeSidebar(): SidebarGroup[] {
  return [
    {
      text: '站点目录',
      en: 'INDEX',
      items: [{ text: '服务器百科（首页）', en: 'Home', link: '/' }],
    },
    {
      text: '服务器章节',
      en: 'SERVERS',
      items: SECTION_LIST.map((section) => ({
        text: section.label,
        en: section.code,
        link: section.href,
      })),
    },
  ]
}

export function normalizePath(value: string): string {
  const clean = value
    .split(/[?#]/)[0]
    .replace(/\/index\.html$/, '/')
    .replace(/\.html$/, '')
    .replace(/\/+$/, '')
  return clean === '' ? '/' : clean
}

export function isSamePath(a: string, b: string): boolean {
  return normalizePath(a) === normalizePath(b)
}

/** Return the section key for a route path, or `'home'` outside any chapter. */
export function getSectionKey(path: string): SectionKey {
  for (const section of SECTION_LIST) {
    if (path === section.href || path.startsWith(section.href)) return section.key
  }
  return 'home'
}

export function getSectionByPath(path: string): SectionInfo | null {
  const key = getSectionKey(path)
  return key === 'home' ? null : (SECTIONS[key] ?? null)
}

/** The section whose directory the sidebar shows for a route; `null` on the
 *  home directory (and anywhere outside the chapters). */
export function getSidebarSection(path: string): SectionInfo | null {
  const key = getSectionKey(path)
  return key === 'home' ? null : (SECTIONS[key] ?? null)
}

export function getSidebarGroups(path: string): SidebarGroup[] {
  const section = getSidebarSection(path)
  return section ? section.sidebar : homeSidebar()
}

export function flattenSidebarLinks(groups: SidebarGroup[]): SidebarLink[] {
  const links: SidebarLink[] = []
  const walk = (items: SidebarLink[]) => {
    for (const item of items) {
      if (item.link) links.push(item)
      if (item.items) walk(item.items)
    }
  }
  for (const group of groups) walk(group.items)
  return links
}

export function findAdjacentPages(
  groups: SidebarGroup[],
  path: string,
): { prev?: SidebarLink; next?: SidebarLink } {
  const links = flattenSidebarLinks(groups)
  const index = links.findIndex((item) => item.link && isSamePath(item.link, path))
  if (index === -1) return {}
  return {
    prev: index > 0 ? links[index - 1] : undefined,
    next: index < links.length - 1 ? links[index + 1] : undefined,
  }
}
