import { cpSync, copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const dist = resolve(root, 'dist')
const SITE = 'https://samdadaa.github.io'

mkdirSync(resolve(dist, 'assets'), { recursive: true })
for (const css of ['styles.css', 'dayra.css']) copyFileSync(resolve(root, 'src', css), resolve(dist, 'assets', css))
cpSync(resolve(root, 'public'), dist, { recursive: true })

// Routen und Seiten-Metadaten werden aus den kompilierten Inhalten abgeleitet,
// damit statische HTML-Dateien (SEO, Link-Vorschauen) je Route eigene Angaben tragen.
const { products } = await import(pathToFileURL(resolve(dist, 'assets/products.js')).href)
const { projects } = await import(pathToFileURL(resolve(dist, 'assets/content.js')).href)

const routes = [
  { path: '/', title: 'Samer Dadah | Business Central. Business Processes. Thoughtful Software.', description: 'Samer Dadah – Dynamics-365-Entwickler in Köln. Business Central, Geschäftsprozesse und eigenständige Softwareprodukte: Lesewerk, Projektwerk, WorkHub, BC Scenario Factory, AL Agentura, OPOS Match, Stammdaten Import Framework, Rolewerk, Startwerk und Prozesswerk.' },
  { path: '/business-central', title: 'Business Central Produkte | Samer Dadah', description: 'Lesewerk, Projektwerk, WorkHub, BC Scenario Factory, AL Agentura, OPOS Match, Stammdaten Import Framework, Rolewerk, Startwerk und Prozesswerk – eigenständige Produkte für Microsoft Dynamics 365 Business Central.' },
  { path: '/projects', title: 'Weitere Projekte | Samer Dadah', description: 'Business-Central-Lösungen aus dem Berufsalltag, Integrationen, Datenmigration und eigene SaaS-Plattformen von Samer Dadah.' },
  { path: '/expertise', title: 'Expertise | Samer Dadah', description: 'Dynamics 365, Business Central, AL, C#, APIs, Integration, TypeScript-SaaS, DevOps und AI-assisted Engineering.' },
  { path: '/about', title: 'Über mich | Samer Dadah', description: 'Dynamics-365-Entwickler in Köln: Geschäftsprozesse verstehen, Probleme erkennen und eigenständige Softwarelösungen entwickeln.' },
  { path: '/contact', title: 'Kontakt | Samer Dadah', description: 'Kontakt zu Samer Dadah für Business Central, Dynamics 365, Integrationen und Produktentwicklung.' },
  ...products.map((p) => ({ path: `/business-central/${p.slug}`, title: `${p.name} – ${p.tagline} | Samer Dadah`, description: p.description })),
  ...projects.map((p) => ({ path: `/projects/${p.slug}`, title: `${p.title} | Samer Dadah`, description: p.summary })),
]

// Version the complete module graph and stylesheets so repeat visitors receive
// the same build even when GitHub Pages or their browser caches older assets.
const assets = resolve(dist, 'assets')
const buildFiles = readdirSync(assets).filter((name) => /\.(js|css)$/.test(name)).sort()
const hash = createHash('sha256')
for (const name of buildFiles) {
  hash.update(name)
  hash.update(readFileSync(resolve(assets, name)))
}
const version = hash.digest('hex').slice(0, 12)
for (const name of buildFiles.filter((name) => name.endsWith('.js'))) {
  const file = resolve(assets, name)
  const code = readFileSync(file, 'utf8').replace(
    /(\bfrom\s+['"])(\.\/[^'"]+\.js)(['"])/g,
    `$1$2?v=${version}$3`,
  )
  writeFileSync(file, code)
}

const escapeAttr = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const shell = readFileSync(resolve(root, 'src/index.html'), 'utf8')
  .replace('/assets/styles.css', `/assets/styles.css?v=${version}`)
  .replace('/assets/dayra.css', `/assets/dayra.css?v=${version}`)
  .replace('/assets/main.js', `/assets/main.js?v=${version}`)

function pageHtml(route) {
  const url = SITE + route.path
  const title = escapeAttr(route.title)
  const description = escapeAttr(route.description)
  return shell
    .replace(/<title>.*<\/title>/, () => `<title>${route.title.replace(/&/g, '&amp;')}</title>`)
    .replace(/(<meta name="description" content=")[^"]*"/, (_, a) => `${a}${description}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, (_, a) => `${a}${title}"`)
    .replace(/(<meta property="og:description" content=")[^"]*"/, (_, a) => `${a}${description}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, (_, a) => `${a}${url}"`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, (_, a) => `${a}${url}"`)
}

for (const route of routes) {
  const target = route.path === '/' ? resolve(dist, 'index.html') : resolve(dist, route.path.slice(1), 'index.html')
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, pageHtml(route))
}
writeFileSync(
  resolve(dist, '404.html'),
  pageHtml({ path: '/', title: 'Seite nicht gefunden | Samer Dadah', description: routes[0].description }).replace('<head>', '<head>\n    <meta name="robots" content="noindex" />'),
)

const today = new Date().toISOString().slice(0, 10)
writeFileSync(
  resolve(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .map((r) => `  <url><loc>${SITE}${r.path}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`,
)
writeFileSync(resolve(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
