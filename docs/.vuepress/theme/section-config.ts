/**
 * Section configuration model.
 *
 * Folders under `docs/` are the single source of truth for the server
 * chapters: every folder directly under `docs/` that is not a dot-directory
 * becomes a section. Its `config.json` (if present) can override the derived
 * name, index, description, colour and sort order; when it is missing all the
 * values fall back to sensible defaults so adding a new folder "just works".
 */
import type { SectionKey } from './types'

export interface QuickLink {
  label: string
  href: string
}

export interface SidebarLink {
  text: string
  en?: string
  link?: string
  badge?: string
  collapsible?: boolean
  items?: SidebarLink[]
}

export interface SidebarGroup {
  text: string
  en?: string
  items: SidebarLink[]
}

/** Shape of a chapter's `config.json` (all fields optional). */
export interface SectionConfigFile {
  /** Display name, also used by the sidebar, footer and header menus. */
  label?: string
  /** Compact name used in the header navigation. */
  shortLabel?: string
  /** Uppercase code shown in navigation and page numbers, e.g. `MODDING`. */
  code?: string
  /** Two-digit index shown before the name, e.g. `01`. */
  index?: string
  /** Chapter summary shown in the home page card and sidebar header. */
  description?: string
  /** Kicker prefix used by pages that do not set their own frontmatter. */
  kicker?: string
  /** Chapter accent colour (hex / CSS colour). Optional. */
  color?: string
  /** Sort order of the chapter among the others. Lower comes first. */
  order?: number
  /** Quick links shown under the description on the home page. */
  quickLinks?: QuickLink[]
  /** URL-safe key. Defaults to the folder name in lowercase. */
  key?: string
  /** Directory (sidebar) groups for this chapter. Defaults to an overview link. */
  sidebar?: SidebarGroup[]
}

/**
 * One scanned folder under `docs/`: its name, its scan position and the
 * parsed contents of its optional `config.json`. Every config field is
 * optional; anything missing falls back to a value derived from the folder.
 */
export interface SectionConfigEntry extends Partial<SectionConfigFile> {
  folder: string
  position: number
}

export interface SectionInfo {
  /** URL-safe key used as the section identifier. */
  key: Exclude<SectionKey, 'home'>
  /** Folder name under `docs/`, e.g. `Modding`. */
  folder: string
  index: string
  code: string
  label: string
  shortLabel: string
  href: string
  description: string
  kicker: string
  quickLinks: QuickLink[]
  /** Optional chapter accent colour from `config.json`. */
  color?: string
  /** Sort order from `config.json` (or file order fallback). */
  order: number
  /** Sidebar groups from `config.json`, or the default overview group. */
  sidebar: SidebarGroup[]
}

/** Convert a folder name to a stable lowercase key (`2B2T` -> `2b2t`). */
export function folderToKey(folder: string): string {
  return folder.trim().toLowerCase().replace(/[^a-z0-9]+/g, '')
}

/** Convert a folder name to a code (`2B2T` -> `2B2T`, `New Server` -> `NEW-SERVER`). */
export function folderToCode(folder: string): string {
  return folder.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '-')
}

/** Sidebar groups for a chapter, falling back to a single overview link. */
export function sectionSidebar(section: {
  label: string
  code: string
  href: string
  sidebar?: SidebarGroup[]
}): SidebarGroup[] {
  if (Array.isArray(section.sidebar) && section.sidebar.length) return section.sidebar
  return [
    {
      text: section.label,
      en: section.code,
      items: [{ text: '服务器概览', en: 'Overview', link: section.href }],
    },
  ]
}

/**
 * Build the structured section info for one scanned folder.
 *
 * `entry.position` is the folder's position in the scan; `order` from
 * `config.json` decides the final chapter order and `index` defaults to that
 * final position, so chapters stay numbered 01, 02, ... even when a new folder
 * is added without an explicit `index` in its config.
 */
export function buildSectionInfo(entry: SectionConfigEntry): SectionInfo {
  const { folder } = entry
  const key = (entry.key || folderToKey(folder)) as Exclude<SectionKey, 'home'>
  const code = entry.code || folderToCode(folder)
  const label = entry.label || folder
  const index = String(entry.index || String(entry.position).padStart(2, '0')).padStart(2, '0')
  const href = `/${folder}/`

  const info: SectionInfo = {
    key,
    folder,
    index,
    code,
    label,
    shortLabel: entry.shortLabel || label,
    href,
    description: entry.description || `${label} 的文档与说明。`,
    kicker: entry.kicker || '服务器概览',
    quickLinks: Array.isArray(entry.quickLinks) ? entry.quickLinks : [],
    color: entry.color,
    order: typeof entry.order === 'number' ? entry.order : entry.position,
    sidebar: [],
  }
  info.sidebar = sectionSidebar({ ...info, sidebar: entry.sidebar })
  return info
}
