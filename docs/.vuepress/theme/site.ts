import type { SectionKey } from './types'

export const SITE = {
  name: 'TrystageServer',
  title: 'TrystageServer Wiki',
  subtitle: '服务器百科',
  description:
    'TrystageServer 服务器百科 — 模组服务器、TSMP 与 2B2T 的机制、配方与物品文档。',
  lang: 'zh-CN',
} as const

export interface QuickLink {
  label: string
  href: string
}

export interface SectionInfo {
  key: Exclude<SectionKey, 'home'>
  index: string
  code: string
  label: string
  shortLabel: string
  href: string
  description: string
  kicker: string
  quickLinks: QuickLink[]
}

export const SECTIONS: Record<Exclude<SectionKey, 'home'>, SectionInfo> = {
  modding: {
    key: 'modding',
    index: '01',
    code: 'MODDING',
    label: '模组服务器',
    shortLabel: '模组服',
    href: '/Modding/',
    description:
      '工业、科技与机制调整。记录模组服务器中与原始模组不同的合成配方、世界生成与玩法更改。',
    kicker: '服务器概览',
    quickLinks: [
      { label: '游戏机制更改', href: '/Modding/Mechanics.html' },
      { label: '物品合成更改', href: '/Modding/Recipe.html' },
    ],
  },
  tsmp: {
    key: 'tsmp',
    index: '02',
    code: 'TSMP',
    label: 'TSMP 生存服',
    shortLabel: 'TSMP',
    href: '/TSMP/',
    description: '由原 TrystageSMP 合并而来的生存服。查看可用功能、已删除功能与新增功能。',
    kicker: '服务器概览',
    quickLinks: [{ label: '服务器功能一览', href: '/TSMP/' }],
  },
  '2b2t': {
    key: '2b2t',
    index: '03',
    code: '2B2T',
    label: '2B2T 无政府服',
    shortLabel: '2B2T',
    href: '/2B2T/',
    description:
      '保留原版无政府玩法，同时加入自定义装备、简化配方与点券复制。新玩家也能快速武装，投入 PvP 与团队建设。',
    kicker: '服务器概览',
    quickLinks: [
      { label: '新增与简化配方', href: '/2B2T/Recipe.html' },
      { label: '特殊物品图鉴', href: '/2B2T/items/' },
    ],
  },
}

export const SECTION_LIST = [SECTIONS.modding, SECTIONS.tsmp, SECTIONS['2b2t']]

export const NAV_LINKS = SECTION_LIST.map((section) => ({
  index: section.index,
  code: section.code,
  label: section.shortLabel,
  href: section.href,
  key: section.key,
}))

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

const HOME_SIDEBAR: SidebarGroup[] = [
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

export const SIDEBARS: Record<string, SidebarGroup[]> = {
  '/Modding/': [
    {
      text: '模组服务器',
      en: 'MODDING',
      items: [
        { text: '服务器概览', en: 'Overview', link: '/Modding/' },
        { text: '游戏机制更改', en: 'Mechanics', link: '/Modding/Mechanics.html' },
        { text: '物品合成更改', en: 'Recipe', link: '/Modding/Recipe.html' },
      ],
    },
  ],
  '/TSMP/': [
    {
      text: 'TSMP 生存服',
      en: 'TSMP',
      items: [{ text: '服务器概览', en: 'Overview', link: '/TSMP/' }],
    },
  ],
  '/2B2T/': [
    {
      text: '开始阅读',
      en: 'START',
      items: [
        { text: '2B2T 服务器 Wiki', en: 'Overview', link: '/2B2T/' },
        { text: '新增与简化配方', en: 'Recipe', link: '/2B2T/Recipe.html' },
      ],
    },
    {
      text: '特殊物品',
      en: 'ITEMS',
      items: [
        { text: '物品图鉴', en: 'Catalogue', link: '/2B2T/items/', badge: '10' },
        {
          text: '自定义物品',
          en: 'Entries',
          collapsible: true,
          items: [
            {
              text: '精炼钻石剑',
              badge: '01',
              link: '/2B2T/items/hardened-diamond-sword.html',
            },
            { text: '维京战斧', badge: '02', link: '/2B2T/items/viking-axe.html' },
            { text: '头顶尖尖帽', badge: '03', link: '/2B2T/items/sharp-helmet.html' },
            {
              text: '精炼钻石胸甲',
              badge: '04',
              link: '/2B2T/items/hardened-diamond-chestplate.html',
            },
            {
              text: '重型下界合金靴',
              badge: '05',
              link: '/2B2T/items/heavy-netherite-boots.html',
            },
            { text: '工人锹', badge: '06', link: '/2B2T/items/worker-shovel.html' },
            { text: '幸运镐', badge: '07', link: '/2B2T/items/lucky-pickaxe.html' },
            {
              text: '世界吞噬者',
              badge: '08',
              link: '/2B2T/items/world-devourer-pickaxe.html',
            },
            { text: '冶炼矿镐', badge: '09', link: '/2B2T/items/smelter-pickaxe.html' },
            { text: '火焰弹', badge: '10', link: '/2B2T/items/fire-charge.html' },
          ],
        },
      ],
    },
  ],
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

export function getSectionKey(path: string): SectionKey {
  if (path.startsWith('/Modding/')) return 'modding'
  if (path.startsWith('/TSMP/')) return 'tsmp'
  if (path.startsWith('/2B2T/')) return '2b2t'
  return 'home'
}

export function getSectionByPath(path: string): SectionInfo | null {
  const key = getSectionKey(path)
  return key === 'home' ? null : SECTIONS[key]
}

/**
 * Sidebar directory for a route. Home uses the site-wide directory; any page
 * outside the three sections (e.g. the 404 page) falls back to it as well.
 */
/** The section whose directory the sidebar shows for a route; `null` on the
 *  home directory (and anywhere outside the three sections). */
export function getSidebarSection(path: string): SectionInfo | null {
  const key = getSectionKey(path)
  return key === 'home' ? null : SECTIONS[key]
}

export function getSidebarGroups(path: string): SidebarGroup[] {
  if (path.startsWith('/2B2T/')) return SIDEBARS['/2B2T/']
  if (path.startsWith('/Modding/')) return SIDEBARS['/Modding/']
  if (path.startsWith('/TSMP/')) return SIDEBARS['/TSMP/']
  return HOME_SIDEBAR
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
