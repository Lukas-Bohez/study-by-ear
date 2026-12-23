import { readFile } from 'node:fs/promises'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const runtimeLicenses = [
  ['StudyHub', './LICENSE'],
  ['Inter', './node_modules/@fontsource-variable/inter/LICENSE'],
  ['React', './node_modules/react/LICENSE'],
  ['React DOM', './node_modules/react-dom/LICENSE'],
  ['Scheduler', './node_modules/scheduler/LICENSE'],
  ['React Router', './node_modules/react-router/LICENSE.md'],
  ['Route Pattern', './node_modules/@remix-run/route-pattern/LICENSE'],
  ['cookie-es', './node_modules/cookie-es/LICENSE'],
]

export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? './' : '/',
  plugins: [
    react(),
    {
      name: 'studyhub-licenses',
      apply: 'build',
      async generateBundle() {
        const notices = await Promise.all(
          runtimeLicenses.map(async ([name, path]) => {
            const license = await readFile(new URL(path, import.meta.url), 'utf8')
            return `${name}\n\n${license.trim()}`
          }),
        )
        this.emitFile({
          type: 'asset',
          fileName: 'LICENSES.txt',
          source: notices.join('\n\n---\n\n'),
        })
      },
    },
  ],

  // Vite sends CSS through Lightning CSS. With the default target it compiles modern CSS away:
  // light-dark() becomes a polyfill. With 'esnext' the CSS stays the way it was written,
  // so DevTools shows light-dark() and @container literally.
  build: {
    target: 'esnext',
  },
}))
