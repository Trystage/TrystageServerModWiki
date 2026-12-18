import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const docsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'docs')
const itemsDir = path.join(docsDir, '2B2T', 'items')

const items = [
  {
    file: 'hardened-diamond-sword.md',
    title: '精炼钻石剑',
    slug: 'hardened-diamond-sword',
    order: 1,
    category: '武器',
    categoryEn: 'WEAPON',
    image: '../img/hardened-diamond-sword.png',
    alt: '精炼钻石剑',
    effects: ['锋利 VII'],
    description: '高伤害的近战武器。',
    recipe: [{ name: '钻石块', count: 2 }, { name: '下界合金锭', count: 1 }],
  },
  {
    file: 'viking-axe.md',
    title: '维京战斧',
    slug: 'viking-axe',
    order: 2,
    category: '武器',
    categoryEn: 'WEAPON',
    image: '../img/viking-axe.png',
    alt: '维京战斧',
    effects: ['效率 VII', '锋利 V'],
    description: '效率 VII，秒破木头，可投掷造成范围伤害的强力战斧。',
    recipe: [{ name: '木棍', count: 2 }, { name: '钻石块', count: 2 }, { name: '下界合金锭', count: 1 }],
  },
  {
    file: 'sharp-helmet.md',
    title: '头顶尖尖帽',
    slug: 'sharp-helmet',
    order: 3,
    category: '护甲',
    categoryEn: 'ARMOR',
    image: '../img/sharp-helmet.png',
    alt: '头顶尖尖帽',
    flavor: '你的头怎么尖尖的',
    trim: '肋骨盔甲纹饰 下界合金质',
    effects: ['保护 VII', '锋利 V', '荆棘 IV', '耐久 V'],
    description: '提供高强度保护，并附带荆棘 IV 效果，你甚至可以拿来当武器。',
    recipe: [
      { name: '钻石块', count: 1 },
      { name: '绿宝石块', count: 4 },
      { name: '下界合金锭', count: 2 },
      { name: '下界合金升级模板', count: 1 },
    ],
  },
  {
    file: 'hardened-diamond-chestplate.md',
    title: '精炼钻石胸甲',
    slug: 'hardened-diamond-chestplate',
    order: 4,
    category: '护甲',
    categoryEn: 'ARMOR',
    image: '../img/hardened-diamond-chestplate.png',
    alt: '精炼钻石胸甲',
    effects: ['保护 V', '弹射物保护 V', '火焰保护 V'],
    description: '提供三重高强度保护。',
    recipe: [{ name: '钻石块', count: 8 }, { name: '下界合金锭', count: 1 }],
  },
  {
    file: 'heavy-netherite-boots.md',
    title: '重型下界合金靴',
    slug: 'heavy-netherite-boots',
    order: 5,
    category: '护甲',
    categoryEn: 'ARMOR',
    image: '../img/heavy-netherite-boots.png',
    alt: '重型下界合金靴',
    trim: '肋骨盔甲纹饰 红石质',
    effects: ['保护 VI', '摔落保护 V', '火焰保护 V'],
    description: '提供三重超高强度保护。',
    recipe: [{ name: '铁块', count: 2 }, { name: '下界合金锭', count: 4 }, { name: '下界合金升级模板', count: 1 }],
  },
  {
    file: 'worker-shovel.md',
    title: '工人锹',
    slug: 'worker-shovel',
    order: 6,
    category: '工具',
    categoryEn: 'TOOL',
    image: '../img/worker-shovel.png',
    alt: '工人锹',
    effects: ['效率 X'],
    description: '效率 X，瞬间挖掘软质方块。',
    recipe: [{ name: '钻石块', count: 1 }, { name: '下界合金锭', count: 1 }, { name: '下界合金升级模板', count: 1 }],
  },
  {
    file: 'lucky-pickaxe.md',
    title: '幸运镐',
    slug: 'lucky-pickaxe',
    order: 7,
    category: '工具',
    categoryEn: 'TOOL',
    image: '../img/lucky-pickaxe.png',
    alt: '幸运镐',
    effects: ['时运 V'],
    description: '时运 V，大幅提高前期矿物掉落。',
    recipe: [{ name: '木棍', count: 2 }, { name: '铁块', count: 2 }, { name: '青金石块', count: 1 }],
  },
  {
    file: 'world-devourer-pickaxe.md',
    title: '世界吞噬者',
    slug: 'world-devourer-pickaxe',
    order: 8,
    category: '工具',
    categoryEn: 'TOOL',
    image: '../img/world-devourer-pickaxe.png',
    alt: '世界吞噬者',
    effects: ['效率 VII'],
    description: '效率 VII，秒破石头。',
    recipe: [{ name: '木棍', count: 2 }, { name: '钻石块', count: 2 }, { name: '下界合金锭', count: 1 }],
  },
  {
    file: 'smelter-pickaxe.md',
    title: '冶炼矿镐',
    slug: 'smelter-pickaxe',
    order: 9,
    category: '工具',
    categoryEn: 'TOOL',
    image: '../img/smelter-pickaxe.png',
    alt: '冶炼矿镐',
    flavor: '自动冶炼！',
    effects: [],
    description: '挖掘矿物时自动将其熔炼为成品。',
    recipe: [{ name: '木棍', count: 2 }, { name: '粗铁', count: 3 }],
  },
  {
    file: 'fire-charge.md',
    title: '火焰弹',
    slug: 'fire-charge',
    order: 10,
    category: '消耗品',
    categoryEn: 'CONSUMABLE',
    image: '../img/fire-charge.png',
    alt: '火焰弹',
    flavor: '似乎有什么不一样',
    effects: [],
    description: '可投掷并产生爆炸。',
    recipe: [{ name: '原版火焰弹', count: 1 }, { name: '烈焰粉', count: 1 }],
  },
]

const q = (value) => JSON.stringify(value)

for (const item of items) {
  // `image` is resolved against the markdown file by VuePress, so the value
  // mirrors the original markdown image path (../img/<slug>.png).
  const lines = ['---']
  lines.push(`title: ${q(item.title)}`)
  lines.push(`pageKind: item`)
  lines.push(`order: ${item.order}`)
  lines.push(`category: ${q(item.category)}`)
  lines.push(`categoryEn: ${q(item.categoryEn)}`)
  if (item.trim) lines.push(`trim: ${q(item.trim)}`)
  if (item.flavor) lines.push(`flavor: ${q(item.flavor)}`)
  lines.push(`description: ${q(item.description)}`)
  lines.push(`image: ${q(item.image)}`)
  if (item.effects.length) {
    lines.push('effects:')
    for (const effect of item.effects) lines.push(`  - ${q(effect)}`)
  }
  lines.push('recipe:')
  for (const ingredient of item.recipe) {
    lines.push(`  - name: ${q(ingredient.name)}`)
    lines.push(`    count: ${ingredient.count}`)
  }
  lines.push('---')
  lines.push('')
  lines.push(`# ${item.title}`)
  lines.push('')
  lines.push('<!-- 正文由主题根据上方 frontmatter 自动排版；修改属性、材料或描述时请直接编辑 frontmatter。 -->')
  lines.push('')
  // The visible image lives in the showcase plate, so the standalone markdown
  // image is hidden in the article.
  lines.push(`<img class="item-md-image" src="${item.image}" alt="${item.alt}" width="460" height="254" />`)
  lines.push('')

  fs.writeFileSync(path.join(itemsDir, item.file), lines.join('\n'), 'utf8')
  console.log('wrote', item.file)
}
