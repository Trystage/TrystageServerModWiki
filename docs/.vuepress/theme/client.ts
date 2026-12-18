import { defineClientConfig } from 'vuepress/client'
import '@fontsource-variable/archivo/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import './styles/index.css'
import Layout from './layouts/Layout.vue'
import NotFound from './layouts/NotFound.vue'
import RecipeCatalog from './components/RecipeCatalog.vue'
import RecipeCompare from './components/RecipeCompare.vue'
import VanillaRecipes from './components/VanillaRecipes.vue'
import ItemDirectory from './components/ItemDirectory.vue'
import { initTheme } from './theme-mode'
import { setupPageTransition } from './page-transition'

export default defineClientConfig({
  enhance({ app, router }) {
    initTheme()
    setupPageTransition(router)
    app.component('RecipeCatalog', RecipeCatalog)
    app.component('RecipeCompare', RecipeCompare)
    app.component('VanillaRecipes', VanillaRecipes)
    app.component('ItemDirectory', ItemDirectory)
  },
  layouts: {
    Layout,
    NotFound,
  },
})
