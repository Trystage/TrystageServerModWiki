export interface SimpleRecipeIngredient {
  name: string
  count?: number
}

export interface SimpleRecipe {
  name: string
  en: string
  tag: string
  image?: string
  ingredients?: SimpleRecipeIngredient[]
  note?: string
}

export const VANILLA_RECIPES: SimpleRecipe[] = [
  {
    name: '附魔之瓶',
    en: 'ENCHANTED BOTTLE',
    tag: '简化配方',
    image: '/2B2T/img/enchanted-bottle.png',
    ingredients: [{ name: '玻璃瓶' }, { name: '青金石', count: 3 }],
  },
  {
    name: '大附魔之瓶',
    en: 'LARGE ENCHANTED BOTTLE',
    tag: '快速配方',
    image: '/2B2T/img/enchanted-bottle-large.png',
    ingredients: [{ name: '玻璃', count: 3 }, { name: '青金石块', count: 1 }],
  },
  {
    name: '末影水晶',
    en: 'END CRYSTAL',
    tag: '简化配方',
    image: '/2B2T/img/ender-crystal.png',
    ingredients: [
      { name: '玻璃', count: 5 },
      { name: '火药', count: 2 },
      { name: '末影之眼', count: 1 },
      { name: '烈焰粉', count: 1 },
    ],
  },
  {
    name: '附魔金苹果',
    en: 'ENCHANTED GOLDEN APPLE',
    tag: '远古配方',
    note: '我们复活了远古的物品合成配方：附魔金苹果，以此弥补 2B2T 服务器无旧 exploit 的体验。',
  },
]