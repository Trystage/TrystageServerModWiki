import { getDirname, path } from 'vuepress/utils'
import type { Theme } from 'vuepress'

const __dirname = getDirname(import.meta.url)

export function wikiTheme(): Theme {
  return {
    name: 'vuepress-theme-trystage',
    clientConfigFile: path.resolve(__dirname, 'client.ts'),
    templateBuild: path.resolve(__dirname, 'templates/build.html'),
  }
}
