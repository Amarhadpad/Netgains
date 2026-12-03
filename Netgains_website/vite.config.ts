import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import fs from 'node:fs'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { vitePrerenderPlugin } from 'vite-prerender-plugin'
import {
  approvedCanonicalPaths,
  renderSitemap,
} from './src/app/utils/routeMetadata'

const UAT_ROBOTS = `User-agent: *
Disallow: /
`

function generatedSeoFilesPlugin(isUat: boolean): Plugin {
  return {
    name: 'netgains-generated-seo-files',
    configureServer(server) {
      server.middlewares.use('/sitemap.xml', (_request, response) => {
        if (isUat) {
          response.statusCode = 404
          response.end()
          return
        }

        response.statusCode = 200
        response.setHeader('Content-Type', 'application/xml; charset=utf-8')
        response.end(renderSitemap())
      })
      server.middlewares.use('/robots.txt', (_request, response, next) => {
        if (!isUat) {
          next()
          return
        }

        response.statusCode = 200
        response.setHeader('Content-Type', 'text/plain; charset=utf-8')
        response.end(UAT_ROBOTS)
      })
    },
    closeBundle() {
      const outputDirectory = path.resolve(__dirname, 'dist')
      const sitemapPath = path.join(outputDirectory, 'sitemap.xml')
      const robotsPath = path.join(outputDirectory, 'robots.txt')

      fs.mkdirSync(outputDirectory, { recursive: true })

      if (isUat) {
        if (fs.existsSync(sitemapPath)) fs.rmSync(sitemapPath)
        fs.writeFileSync(robotsPath, UAT_ROBOTS)
        return
      }

      fs.writeFileSync(sitemapPath, renderSitemap())
    },
  }
}

function custom404ArtifactPlugin(): Plugin {
  return {
    name: 'netgains-custom-404-artifact',
    generateBundle: {
      order: 'post',
      sequential: true,
      handler(_options, bundle) {
        const source404 = bundle['404/index.html']

        if (!source404 || source404.type !== 'asset') {
          this.error('Expected the prerendered 404 page at 404/index.html')
        }

        this.emitFile({
          type: 'asset',
          fileName: '404.html',
          source: source404.source,
        })
      },
    },
  }
}

export default defineConfig(({ mode }) => {
  const isUat = mode === 'uat'

  return {
    plugins: [
      react(),
      tailwindcss(),
      generatedSeoFilesPlugin(isUat),

      vitePrerenderPlugin({
        renderTarget: '#root',
        prerenderScript: path.resolve(__dirname, './src/prerender.tsx'),
        additionalPrerenderRoutes: [...approvedCanonicalPaths, '/404/'],
      }),
      custom404ArtifactPlugin(),
    ],

    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  }
})
// import { defineConfig } from 'vite'
// import path from 'path'
// import tailwindcss from '@tailwindcss/vite'
// import react from '@vitejs/plugin-react'

// export default defineConfig({
//   plugins: [
//     // The React and Tailwind plugins are both required for Make, even if
//     // Tailwind is not being actively used – do not remove them
//     react(),
//     tailwindcss(),
//   ],
//   resolve: {
//     alias: {
//       // Alias @ to the src directory
//       '@': path.resolve(__dirname, './src'),
//     },
//   },
// })
