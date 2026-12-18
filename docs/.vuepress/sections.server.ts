/**
 * Node-side section scanner.
 *
 * Kept in its own module so Node code (`config.ts`, `wiki-index.ts`) can use
 * it directly; the browser/SSR bundle must never import this file because it
 * is replaced by the `virtual:wiki-sections` Vite module.
 */
import fs from 'node:fs'
import path from 'node:path'
import { folderToKey } from './theme/section-config'
import type { SectionConfigEntry, SectionConfigFile } from './theme/section-config'

/**
 * Scan the folders directly under `docs/`: every non-dot directory is a server
 * chapter. Each folder may provide a `config.json` overriding its display
 * name, index, description, colour, order, quick links and sidebar; anything
 * omitted falls back to sensible defaults derived from the folder name.
 */
export function scanSections(dir: string): SectionConfigEntry[] {
  const folders = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b))

  const seenKeys = new Set<string>()
  return folders.map((folder, index) => {
    let config: SectionConfigFile = {}
    const configPath = path.join(dir, folder, 'config.json')
    if (fs.existsSync(configPath)) {
      try {
        // Strip a UTF-8 BOM so files saved by Windows editors still parse.
        const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8').replace(/^\uFEFF/, ''))
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          config = parsed as SectionConfigFile
        }
      } catch (error) {
        console.warn(`[wiki-sections] Failed to read ${configPath}: ${String(error)}`)
      }
    }

    // Keep keys unique even if two configs declare the same one.
    const baseKey = config.key || folderToKey(folder)
    let key = baseKey
    let n = 1
    while (seenKeys.has(key)) key = `${baseKey}${++n}`
    seenKeys.add(key)

    return { folder, position: index + 1, ...config, key }
  })
}
