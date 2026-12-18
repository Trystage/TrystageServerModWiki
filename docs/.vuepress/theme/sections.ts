/**
 * Client-safe chapter list.
 *
 * The list is generated in Node (see config.ts) from the folders under `docs/`
 * and each folder's optional `config.json`, then exposed through the
 * `virtual:wiki-sections` Vite module so client, SSR and dev all share it.
 * This module is the single place that reads the virtual data; Node code must
 * use `sections.server.ts` instead (it cannot load virtual modules).
 */
import { buildSectionInfo } from './section-config'
import type { SectionConfigEntry, SectionInfo } from './section-config'

import { sectionEntries } from 'virtual:wiki-sections'

/** All chapters, ordered by `config.order` (or folder name), numbered 01, 02, ... */
export function loadSections(): SectionInfo[] {
  const ordered = [...(sectionEntries as SectionConfigEntry[])].sort(
    (a, b) => (a.order ?? a.position) - (b.order ?? b.position) || a.folder.localeCompare(b.folder),
  )
  return ordered.map((entry, position) =>
    buildSectionInfo({
      ...entry,
      position,
      index: entry.index ?? String(position).padStart(2, '0'),
    }),
  )
}
