import { dayraShowcase } from './dayra.js'
import { flowMeta, flowScene, hasFlow, wireFlows } from './flow.js'
import { experience, profile, projectGroups, projects, skillGroups, type Project } from './content.js'
import { productBySlug, products, type Product, type Shot } from './products.js'

const appRoot = document.querySelector<HTMLDivElement>('#app') as HTMLDivElement
if (!appRoot) throw new Error('App root not found')

const SITE = 'https://samdadaa.github.io'
const DEFAULT_DESCRIPTION = 'Samer Dadah – Dynamics-365-Entwickler in Köln. Business Central, Geschäftsprozesse und eigenständige Softwareprodukte: Lesewerk, Projektwerk, WorkHub, BC Scenario Factory, AL Agentura, OPOS Match und Stammdaten Import Framework.'

function escapeHtml(value: string): string {
  return value.replace(/[&<>'"]/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;',
  }[char] ?? char))
}

const ICONS: Record<string, string> = {
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  external: '<path d="M15 3h6v6M10 14 21 3M18 13v7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 7 9 6 9-6"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="1"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3.28-.36 6.72-1.61 6.72-7.25A5.65 5.65 0 0 0 19.22 3.3 5.27 5.27 0 0 0 19.08.3S17.9-.08 15 1.8a13.38 13.38 0 0 0-6 0C6.1-.08 4.92.3 4.92.3a5.27 5.27 0 0 0-.14 3A5.65 5.65 0 0 0 3.28 7.3c0 5.63 3.44 6.88 6.72 7.25A4.8 4.8 0 0 0 9 18v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
}

function icon(name: string, size = 18): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${ICONS[name] ?? ''}</svg>`
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

// ---- Gemeinsame Bausteine ----------------------------------------------------------------

function logoPlate(product: Product, size: 'sm' | 'md' | 'lg' = 'md'): string {
  const img = (src: string, cls: string) => `<img class="${cls}" src="${src}" alt="" width="96" height="96" loading="lazy" decoding="async" />`
  const images = product.logoDark ? img(product.logo, 'only-light') + img(product.logoDark, 'only-dark') : img(product.logo, product.slug === 'opos-match' ? 'logo-lift' : '')
  return `<span class="plate plate-${size}${product.logoPlate === 'dark' ? ' plate-dark' : ''}">${images}</span>`
}

function shotFigure(shot: Shot, opts: { eager?: boolean; caption?: boolean } = {}): string {
  const loading = opts.eager ? 'eager' : 'lazy'
  const img = (src: string, cls: string) =>
    `<img class="${cls}" src="${src}" alt="${escapeHtml(shot.alt)}" width="${shot.w}" height="${shot.h}" loading="${loading}" decoding="async" />`
  const images = shot.srcDark ? img(shot.src, 'only-light') + img(shot.srcDark, 'only-dark') : img(shot.src, '')
  return `<figure class="shot"><div class="shot-frame">${images}</div>${opts.caption === false ? '' : `<figcaption>${escapeHtml(shot.caption)}</figcaption>`}</figure>`
}

function productAccent(slug: string): string {
  const meta = flowMeta(slug)
  return meta ? `--flow-l:${meta.accent[0]};--flow-d:${meta.accent[1]}` : ''
}

function sectionHead(kicker: string, title: string, lead = ''): string {
  return `<header class="sec-head reveal"><p class="kicker">${escapeHtml(kicker)}</p><h2>${title}</h2>${lead ? `<p class="sec-lead">${escapeHtml(lead)}</p>` : ''}</header>`
}

function navLink(path: string, label: string): string {
  const current = window.location.pathname.replace(/\/+$/, '') || '/'
  const active = path === '/' ? current === '/' : current === path || current.startsWith(path + '/')
  return `<a class="nav-link${active ? ' active' : ''}" href="${path}" data-link${active ? ' aria-current="page"' : ''}>${label}</a>`
}

const NAV: Array<[string, string]> = [
  ['/business-central', 'Business Central'],
  ['/projects', 'Weitere Projekte'],
  ['/expertise', 'Expertise'],
  ['/about', 'Über mich'],
]

function layout(content: string): string {
  const links = NAV.map(([path, label]) => navLink(path, label)).join('')
  return `
    <a class="skip-link" href="#main">Zum Inhalt springen</a>
    <header class="site-header">
      <div class="wrap nav-wrap">
        <a class="brand" href="/" data-link aria-label="Samer Dadah – Startseite"><span class="brand-name">Samer Dadah</span></a>
        <nav class="desktop-nav" aria-label="Hauptnavigation">${links}</nav>
        <div class="nav-actions">
          <button class="icon-button" type="button" id="theme-toggle" aria-label="Darstellung wechseln"></button>
          <a class="nav-contact" href="/contact" data-link>Kontakt</a>
          <button class="icon-button mobile-menu-button" type="button" id="mobile-menu-button" aria-label="Menü öffnen" aria-expanded="false" aria-controls="mobile-nav">${icon('menu', 22)}</button>
        </div>
      </div>
      <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile Navigation" hidden><div class="wrap">${links}${navLink('/contact', 'Kontakt')}</div></nav>
    </header>
    <main id="main" tabindex="-1">${content}</main>
    <footer class="site-footer">
      <div class="wrap footer-grid">
        <div><strong class="footer-name">Samer Dadah</strong><p class="footer-motto">Business Central. Business Processes. Thoughtful Software.</p></div>
        <div class="footer-links"><a href="/business-central" data-link>Business Central</a><a href="/projects" data-link>Weitere Projekte</a><a href="/contact" data-link>Kontakt</a></div>
        <div class="footer-links"><a href="${profile.github}" target="_blank" rel="noreferrer">GitHub</a><a href="${profile.linkedin}" target="_blank" rel="noreferrer">LinkedIn</a><a href="mailto:${profile.email}">E-Mail</a></div>
      </div>
      <div class="wrap footer-bottom"><span>© ${new Date().getFullYear()} Samer Dadah</span><span>Köln · TypeScript, SVG und CSS ohne Framework</span></div>
    </footer>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>`
}

function contactBand(): string {
  return `<section class="band wrap reveal"><div class="band-copy"><p class="kicker">Kontakt</p><h2>Ein Prozess, der klemmt?<br>Reden wir darüber.</h2></div><div class="band-actions"><a class="btn" href="/contact" data-link>Kontakt aufnehmen ${icon('arrow')}</a><a class="link" href="mailto:${profile.email}">${profile.email}</a></div></section>`
}

// ---- Startseite ---------------------------------------------------------------------------

function flowBand(): string {
  return `<nav class="flowband" aria-label="Meine Business-Central-Produkte"><span class="flowband-line" aria-hidden="true"></span><ol>${products
    .map((p, i) => `<li style="${productAccent(p.slug)}"><a href="/business-central/${p.slug}" data-link>${logoPlate(p, 'sm')}<span class="fb-n">${pad(i + 1)}</span><span class="fb-name">${escapeHtml(p.name)}</span></a></li>`)
    .join('')}</ol></nav>`
}

function stage(): string {
  const items = products
    .map((p, i) => `<li class="stage-item${i === 0 ? ' is-active' : ''}" style="${productAccent(p.slug)}">
      <button class="stage-btn" type="button" id="st-${p.slug}" aria-expanded="${i === 0}" aria-controls="sp-${p.slug}" data-stage="${p.slug}">
        <span class="stage-n">${pad(i + 1)}</span>
        <span class="stage-title"><strong>${escapeHtml(p.name)}</strong><em>${escapeHtml(p.slogan)}</em></span>
      </button>
      <div class="stage-panel" id="sp-${p.slug}" role="region" aria-labelledby="st-${p.slug}">
        ${flowScene(p.slug)}
        <p class="stage-text">${escapeHtml(p.teaser)}</p>
        <a class="link" href="/business-central/${p.slug}" data-link>${escapeHtml(p.name)} ansehen ${icon('arrow')}</a>
      </div>
    </li>`)
    .join('')
  return `<ol class="stage" data-stage-root>${items}</ol>`
}

const SIGNATURES: Array<[string, string]> = [
  ['lesewerk', 'bucht nie automatisch – das Ergebnis ist ein Einkaufsbeleg zur Prüfung.'],
  ['opos-match', 'trennt Vorauswahl und Buchung und prüft vor jedem Ausgleich erneut.'],
  ['workhub', 'liest nur. Kein Standardbeleg wird verändert, nichts wird gebucht.'],
  ['stammdaten-import-framework', 'zeigt Fehler im Probelauf, bevor ein einziger Datensatz geschrieben wird.'],
  ['bc-scenario-factory', 'verlangt eine ausdrückliche Freigabe für Generierung und Buchung – und läuft nur in der Sandbox.'],
  ['al-agentura', 'zeigt erst die Vorschau und legt nur nach Bestätigung an, was fehlt.'],
]

function homePage(): string {
  const work = projectGroups[0]
  const workProjects = (work?.slugs ?? []).map((s) => projects.find((p) => p.slug === s)).filter((p): p is Project => Boolean(p))
  return layout(`
    <section class="hero wrap">
      <div class="hero-grid">
        <div class="hero-copy">
          <p class="kicker">Samer Dadah · Dynamics-365-Entwickler · Köln</p>
          <h1><span>Business Central.</span><span>Business Processes.</span><span class="hl">Thoughtful Software.</span></h1>
          <p class="hero-lead">Ich verstehe, wie Geschäftsprozesse in Unternehmen laufen, erkenne, wo sie hakeln, und entwickle daraus eigenständige Software für Microsoft Dynamics 365 Business Central.</p>
          <div class="hero-actions"><a class="btn" href="/business-central" data-link>Sieben Produkte ansehen ${icon('arrow')}</a><a class="link" href="${profile.resume}" target="_blank" rel="noopener">Lebenslauf als PDF ${icon('download')}</a></div>
        </div>
        <figure class="hero-portrait"><img src="/assets/samer-dadah.jpg" alt="Porträt von Samer Dadah" width="314" height="314" fetchpriority="high" /><figcaption>Seit 2023 Dynamics 365 Developer.</figcaption></figure>
      </div>
      ${flowBand()}
    </section>

    <section class="section wrap">
      ${sectionHead('Business Central', 'Sieben Produkte. Jedes beginnt mit einem Problem aus dem Büroalltag.', 'Wählen Sie ein Produkt: Die Animation zeigt, wie sein Prozess abläuft.')}
      ${stage()}
      <p class="after-stage reveal"><a class="link" href="/business-central" data-link>Alle Produkte im Detail ${icon('arrow')}</a></p>
    </section>

    <section class="section signature">
      <div class="wrap signature-grid">
        <div class="reveal">
          <p class="kicker">Gemeinsame Handschrift</p>
          <h2>Meine Produkte bereiten vor.<br><span class="hl">Sie entscheiden.</span></h2>
          <p class="sec-lead">Software soll Arbeit abnehmen, aber keine Verantwortung verstecken. Deshalb folgen alle meine Business-Central-Produkte demselben Prinzip.</p>
        </div>
        <ul class="signature-list">${SIGNATURES.map(([slug, text]) => {
          const p = productBySlug(slug)
          return p ? `<li class="reveal"><a href="/business-central/${p.slug}" data-link><strong>${escapeHtml(p.name)}</strong> ${escapeHtml(text)}</a></li>` : ''
        }).join('')}</ul>
      </div>
    </section>

    <section class="section wrap">
      ${sectionHead('Berufsalltag', 'Business Central, wie es bei Kunden gebraucht wird.', work?.text)}
      <ul class="rows">${workProjects.slice(0, 4).map((p, i) => projectRow(p, i)).join('')}</ul>
      <p class="after-stage reveal"><a class="link" href="/projects" data-link>Alle weiteren Projekte ${icon('arrow')}</a></p>
    </section>

    ${contactBand()}
  `)
}

// ---- Business-Central-Übersicht ------------------------------------------------------------

function productRow(p: Product, i: number): string {
  const visual = p.shots[0] ? shotFigure(p.shots[0], { caption: false }) : `<div class="row-scene">${flowScene(p.slug)}</div>`
  return `<article class="prow reveal ${i % 2 ? 'flip' : ''}" style="${productAccent(p.slug)}">
    <a class="prow-visual" href="/business-central/${p.slug}" data-link aria-label="${escapeHtml(p.name)} ansehen" tabindex="-1">${visual}</a>
    <div class="prow-copy">
      <p class="prow-n">${pad(i + 1)} / ${pad(products.length)}</p>
      <div class="prow-id">${logoPlate(p, 'md')}<h2>${escapeHtml(p.name)}</h2></div>
      <p class="prow-slogan">${escapeHtml(p.slogan)}</p>
      <p>${escapeHtml(p.teaser)}</p>
      <a class="link" href="/business-central/${p.slug}" data-link>Produkt ansehen ${icon('arrow')}</a>
    </div>
  </article>`
}

function businessCentralPage(): string {
  return layout(`
    <section class="page-head wrap reveal">
      <p class="kicker">Business Central</p>
      <h1>Sieben Produkte für Prozesse, die im ERP täglich Zeit kosten.</h1>
      <p class="page-lead">Rechnungen lesen, Projekte führen, Kunden überblicken, Testdaten erzeugen, Posten ausgleichen, Daten migrieren, Entwicklungsumgebungen ordnen. Jedes Produkt löst ein konkretes Problem und lässt die Entscheidung beim Menschen.</p>
    </section>
    <section class="wrap prows">${products.map(productRow).join('')}</section>
    ${contactBand()}
  `)
}

// ---- Produktseite -------------------------------------------------------------------------

function productPage(p: Product, index: number): string {
  const prev = products[(index + products.length - 1) % products.length]
  const next = products[(index + 1) % products.length]
  const heroVisual = p.shots[0]
    ? shotFigure(p.shots[0], { eager: true })
    : `<figure class="shot shot-scene"><div class="shot-frame scene-frame">${flowScene(p.slug)}</div><figcaption>Von der vorhandenen Struktur zum vorbereiteten Projekt.</figcaption></figure>`
  const flowBlock = `<div class="pflow-scene">${p.shots[0] ? flowScene(p.slug) : ''}</div>`
  const rest = p.shots.slice(1)
  return layout(`
    <article class="product" style="${productAccent(p.slug)}">
      <header class="phero wrap">
        <a class="back-link" href="/business-central" data-link>← Business Central</a>
        <div class="phero-id">${logoPlate(p, 'lg')}<p class="phero-name">${escapeHtml(p.name)}<span>${escapeHtml(p.tagline)}</span></p></div>
        <h1>${escapeHtml(p.slogan)}</h1>
        <dl class="facts">${p.facts.map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}</dl>
      </header>

      <div class="wrap pshot">${heroVisual}</div>

      <section class="wrap pblock reveal">
        <p class="kicker">Das Problem</p>
        <div class="pblock-body"><p class="big">${escapeHtml(p.problem)}</p></div>
      </section>

      <section class="wrap pblock reveal">
        <p class="kicker">Die Lösung</p>
        <div class="pblock-body"><p class="big">${escapeHtml(p.solution)}</p></div>
      </section>

      <section class="wrap pflow reveal ${index % 2 ? 'flip' : ''}" aria-label="So läuft der Prozess ab">
        ${p.shots[0] ? flowBlock : ''}
        <div class="pflow-copy">
          <p class="kicker">So läuft es ab</p>
          <ol class="steps">${p.steps.map((s, i) => `<li><span class="steps-n">${pad(i + 1)}</span><div><strong>${escapeHtml(s.title)}</strong><p>${escapeHtml(s.text)}</p></div></li>`).join('')}</ol>
        </div>
      </section>

      <section class="wrap pvalue">
        <p class="kicker reveal">Mehrwert</p>
        <ul class="value-list">${p.value.map((v, i) => `<li class="reveal"><span class="value-n">${pad(i + 1)}</span><h3>${escapeHtml(v.title)}</h3><p>${escapeHtml(v.text)}</p></li>`).join('')}</ul>
      </section>

      ${rest.length ? `<section class="wrap pshots">${rest.map((s, i) => `<div class="pshots-item reveal ${i % 2 ? 'late' : ''}">${shotFigure(s)}</div>`).join('')}</section>` : ''}

      <section class="wrap pmeta reveal">
        <div><p class="kicker">Für wen</p><p>${escapeHtml(p.audience)}</p></div>
        <div><p class="kicker">Entwicklungsstand</p><p>${escapeHtml(p.status)}</p></div>
        ${p.link ? `<div><p class="kicker">Weiterführend</p><p><a class="link" href="${escapeHtml(p.link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.link.label)} ${icon('external', 16)}</a></p></div>` : ''}
      </section>

      <nav class="wrap pnext" aria-label="Weitere Produkte">
        ${prev ? `<a href="/business-central/${prev.slug}" data-link><small>← Vorheriges Produkt</small><strong>${escapeHtml(prev.name)}</strong></a>` : ''}
        ${next ? `<a href="/business-central/${next.slug}" data-link class="next"><small>Nächstes Produkt →</small><strong>${escapeHtml(next.name)}</strong></a>` : ''}
      </nav>
    </article>
    ${contactBand()}
  `)
}

// ---- Weitere Projekte ---------------------------------------------------------------------

function projectRow(p: Project, i: number): string {
  return `<li class="row reveal"><a href="/projects/${p.slug}" data-link>
    <span class="row-n">${pad(i + 1)}</span>
    <span class="row-title">${p.logo ? `<img class="row-logo" src="${escapeHtml(p.logo)}" alt="" width="28" height="28" loading="lazy" />` : ''}<strong>${escapeHtml(p.title)}</strong><em>${escapeHtml(p.kicker)}</em></span>
    <span class="row-text">${escapeHtml(p.summary)}</span>
    <span class="row-go" aria-hidden="true">${icon('arrow')}</span>
  </a></li>`
}

function projectsPage(): string {
  return layout(`
    <section class="page-head wrap reveal">
      <p class="kicker">Weitere Projekte</p>
      <h1>Aus dem Berufsalltag und aus eigenen Produktideen.</h1>
      <p class="page-lead">Neben den sieben Business-Central-Produkten entstehen Lösungen und Integrationen für Kunden sowie eigene SaaS-Plattformen. Kundendaten und interner Quellcode bleiben bewusst außen vor.</p>
    </section>
    ${projectGroups.map((group) => {
      const list = group.slugs.map((s) => projects.find((p) => p.slug === s)).filter((p): p is Project => Boolean(p))
      return `<section class="section wrap">${sectionHead('Projekte', escapeHtml(group.title), group.text)}<ul class="rows">${list.map(projectRow).join('')}</ul></section>`
    }).join('')}
    ${contactBand()}
  `)
}

function projectDetailPage(project: Project): string {
  const all = projectGroups.flatMap((g) => g.slugs)
  const idx = all.indexOf(project.slug)
  const next = projects.find((p) => p.slug === all[(idx + 1) % all.length])
  const isDayra = project.slug === 'floday-dayra'
  const scene = hasFlow(project.slug) ? flowScene(project.slug) : ''
  const meta = flowMeta(project.slug)
  return layout(`
    <article class="product" style="${productAccent(project.slug)}">
      <header class="phero wrap">
        <a class="back-link" href="/projects" data-link>← Weitere Projekte</a>
        <p class="kicker">${escapeHtml(project.kicker)}</p>
        <h1>${project.logo ? `<img class="title-logo" src="${escapeHtml(project.logo)}" alt="" width="56" height="56" />` : ''}${escapeHtml(project.title)}</h1>
        <p class="page-lead">${escapeHtml(project.summary)}</p>
        ${project.website ? `<p><a class="btn" href="${escapeHtml(project.website)}" target="_blank" rel="noopener noreferrer">floday.de besuchen ${icon('external', 16)}</a></p>` : ''}
      </header>
      ${isDayra ? dayraShowcase() : scene ? `<section class="wrap pshot"><figure class="shot shot-scene"><div class="shot-frame scene-frame">${scene}</div><figcaption>${escapeHtml(meta?.label ?? '')}</figcaption></figure></section>` : ''}
      <section class="wrap pblock reveal"><p class="kicker">Ausgangslage</p><div class="pblock-body"><p class="big">${escapeHtml(project.challenge)}</p></div></section>
      <section class="wrap pblock reveal"><p class="kicker">Lösung</p><div class="pblock-body"><p class="big">${escapeHtml(project.solution)}</p></div></section>
      <section class="wrap pvalue"><p class="kicker reveal">Wirkung</p><ul class="value-list">${project.impact.map((item, i) => `<li class="reveal"><span class="value-n">${pad(i + 1)}</span><h3>${escapeHtml(item)}</h3></li>`).join('')}</ul></section>
      <section class="wrap pmeta reveal">
        <div><p class="kicker">Schwerpunkte</p><p>${project.highlights.map(escapeHtml).join(' · ')}</p></div>
        <div><p class="kicker">Technik</p><p>${project.technologies.map(escapeHtml).join(' · ')}</p></div>
        ${project.privacyNote ? `<div><p class="kicker">Hinweis</p><p>${escapeHtml(project.privacyNote)}</p></div>` : ''}
      </section>
      ${next ? `<nav class="wrap pnext" aria-label="Weiteres Projekt"><a href="/projects" data-link><small>← Alle Projekte</small><strong>Übersicht</strong></a><a href="/projects/${next.slug}" data-link class="next"><small>Nächstes Projekt →</small><strong>${escapeHtml(next.title)}</strong></a></nav>` : ''}
    </article>
    ${contactBand()}
  `)
}

// ---- Expertise, Über mich, Kontakt ---------------------------------------------------------

function expertisePage(): string {
  return layout(`
    <section class="page-head wrap reveal">
      <p class="kicker">Expertise</p>
      <h1>Microsoft Business Applications, ergänzt um moderne Produktentwicklung.</h1>
      <p class="page-lead">Mein Schwerpunkt liegt auf Dynamics 365, Business Central, Integrationen und Prozessautomatisierung. Dazu kommen TypeScript-SaaS, Datenbanken, DevOps und AI-assisted Engineering.</p>
    </section>
    <section class="wrap skills">${skillGroups.map((g, i) => `<div class="skill reveal"><p class="skill-n">${pad(i + 1)}</p><div class="skill-head"><h2>${escapeHtml(g.title)}</h2><p>${escapeHtml(g.subtitle)}</p></div><ul>${g.items.map((it) => `<li>${escapeHtml(it)}</li>`).join('')}</ul></div>`).join('')}</section>
    <section class="section wrap">
      <div class="mindset reveal">
        <p class="kicker">Arbeitsweise</p>
        <h2>Vom Bildschirm bis zum Geschäftsergebnis.</h2>
        <p class="sec-lead">Software ist für mich keine Sammlung einzelner Masken. Entscheidend sind Datenfluss, Fachregeln, Berechtigungen, Fehlerverhalten und eine Oberfläche, die den Prozess erklärt.</p>
        <p class="chain" aria-label="Von der Oberfläche zum Ergebnis"><span>Oberfläche</span><i></i><span>Schnittstelle</span><i></i><span>Fachlogik</span><i></i><span>Daten</span><i></i><span>Nachvollziehbarkeit</span></p>
      </div>
    </section>
    ${contactBand()}
  `)
}

function aboutPage(): string {
  return layout(`
    <section class="page-head wrap about-head reveal">
      <div>
        <p class="kicker">Über mich</p>
        <h1>Softwareentwicklung mit Blick auf Fachlichkeit und Produkt.</h1>
        <p class="page-lead">Ich arbeite als Dynamics-365-Developer in Köln. Mein Alltag verbindet Business Central, CRM, C#, AL, JavaScript, APIs, Reports und Integrationslogik. Parallel entwickle ich eigene Produkte – für Business Central und als SaaS.</p>
      </div>
      <img class="about-photo" src="/assets/samer-dadah.jpg" alt="Samer Dadah" width="314" height="314" />
    </section>
    <section class="section wrap about-grid">
      <div>${sectionHead('Beruflicher Weg', 'Stationen, die meine Arbeit prägen.')}
        <ol class="timeline">${experience.map((item) => `<li class="reveal"><span class="tl-date">${escapeHtml(item.period)}</span><div><h3>${escapeHtml(item.title)}</h3><strong>${escapeHtml(item.company)}</strong><p>${escapeHtml(item.text)}</p></div></li>`).join('')}</ol>
      </div>
      <aside class="reveal"><dl class="facts facts-col"><div><dt>Rolle</dt><dd>Dynamics 365 Developer</dd></div><div><dt>Region</dt><dd>${profile.location}</dd></div><div><dt>Fokus</dt><dd>Business Central, CRM, APIs, SaaS</dd></div><div><dt>Sprachen</dt><dd>Arabisch, Deutsch, Englisch</dd></div></dl><p><a class="btn" href="${profile.resume}" target="_blank" rel="noopener">Lebenslauf öffnen ${icon('download')}</a></p></aside>
    </section>
    <section class="section wrap values">
      <div class="reveal"><p class="kicker">Was mir wichtig ist</p><h2>Komplexität reduzieren, ohne sie zu verstecken.</h2></div>
      <div class="values-list">
        <div class="reveal"><h3>Verstehen</h3><p>Vor der technischen Lösung steht die Frage, welcher Geschäftsprozess wirklich abgebildet werden soll.</p></div>
        <div class="reveal"><h3>Vereinfachen</h3><p>Gute Software macht komplexe Abläufe für Anwender klarer, nicht nur für Entwickler eleganter.</p></div>
        <div class="reveal"><h3>Verbessern</h3><p>Ich iteriere anhand von Tests, echten Abläufen und konkretem Feedback.</p></div>
      </div>
    </section>
    ${contactBand()}
  `)
}

function contactPage(): string {
  return layout(`
    <section class="page-head wrap reveal">
      <p class="kicker">Kontakt</p>
      <h1>Sprechen wir über Ihre Prozesse, eine Position oder ein Projekt.</h1>
      <p class="page-lead">Das Formular erstellt eine vollständige E-Mail in Ihrem Mailprogramm. Alternativ können Sie die Adresse direkt kopieren.</p>
    </section>
    <section class="wrap contact-layout">
      <div class="contact-direct reveal">
        <h2>${profile.email}</h2>
        <p>Für Business Central, Dynamics 365, Integrationen, Automatisierung und SaaS-Themen.</p>
        <ul class="contact-links">
          <li><a href="mailto:${profile.email}">${icon('mail')} E-Mail schreiben</a></li>
          <li><button type="button" id="copy-email">${icon('copy')} Adresse kopieren</button></li>
          <li><a href="${profile.linkedin}" target="_blank" rel="noreferrer">${icon('linkedin')} LinkedIn</a></li>
          <li><a href="${profile.github}" target="_blank" rel="noreferrer">${icon('github')} GitHub</a></li>
        </ul>
      </div>
      <form class="contact-form reveal" id="contact-form">
        <div class="form-row"><label>Ihr Name<input name="name" autocomplete="name" required /></label><label>Unternehmen<input name="company" autocomplete="organization" /></label></div>
        <label>Ihre E-Mail<input type="email" name="email" autocomplete="email" required /></label>
        <label>Anliegen<select name="topic"><option>Job / Position</option><option>Projekt / Zusammenarbeit</option><option>Dynamics 365 / Business Central</option><option>SaaS / Produktentwicklung</option><option>Sonstiges</option></select></label>
        <label>Nachricht<textarea name="message" rows="6" required></textarea></label>
        <button class="btn" type="submit">E-Mail vorbereiten ${icon('arrow')}</button>
        <p class="form-note">Ihre Eingaben werden nicht gespeichert und nicht an einen Server gesendet.</p>
      </form>
    </section>
  `)
}

function notFoundPage(): string {
  return layout(`<section class="page-head wrap"><p class="kicker">404</p><h1>Diese Seite gibt es nicht.</h1><p class="page-lead">Zurück zur Startseite oder direkt zu den Business-Central-Produkten.</p><p class="hero-actions"><a class="btn" href="/" data-link>Startseite ${icon('arrow')}</a><a class="link" href="/business-central" data-link>Business Central</a></p></section>`)
}

// ---- Routing -----------------------------------------------------------------------------

type Meta = { title: string; description: string }

function setMeta({ title, description }: Meta, path: string): void {
  document.title = title
  const set = (selector: string, attr: string, value: string) => document.querySelector(selector)?.setAttribute(attr, value)
  const url = SITE + (path === '/' ? '/' : path)
  set('meta[name="description"]', 'content', description)
  set('meta[property="og:title"]', 'content', title)
  set('meta[property="og:description"]', 'content', description)
  set('meta[property="og:url"]', 'content', url)
  set('link[rel="canonical"]', 'href', url)
}

function render(): void {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  let content = ''
  let meta: Meta = { title: 'Samer Dadah | Business Central. Business Processes. Thoughtful Software.', description: DEFAULT_DESCRIPTION }
  if (path === '/') content = homePage()
  else if (path === '/business-central') {
    content = businessCentralPage()
    meta = { title: 'Business Central Produkte | Samer Dadah', description: 'Lesewerk, Projektwerk, WorkHub, BC Scenario Factory, AL Agentura, OPOS Match und Stammdaten Import Framework – eigenständige Produkte für Microsoft Dynamics 365 Business Central.' }
  } else if (path.startsWith('/business-central/')) {
    const slug = path.split('/').filter(Boolean).at(-1) ?? ''
    const index = products.findIndex((p) => p.slug === slug)
    const product = products[index]
    if (product) { content = productPage(product, index); meta = { title: `${product.name} – ${product.tagline} | Samer Dadah`, description: product.description } }
    else content = notFoundPage()
  } else if (path === '/projects') {
    content = projectsPage()
    meta = { title: 'Weitere Projekte | Samer Dadah', description: 'Business-Central-Lösungen aus dem Berufsalltag, Integrationen, Datenmigration und eigene SaaS-Plattformen von Samer Dadah.' }
  } else if (path.startsWith('/projects/')) {
    const slug = path.split('/').filter(Boolean).at(-1)
    const project = projects.find((p) => p.slug === slug)
    if (project) { content = projectDetailPage(project); meta = { title: `${project.title} | Samer Dadah`, description: project.summary } }
    else content = notFoundPage()
  } else if (path === '/expertise') {
    content = expertisePage()
    meta = { title: 'Expertise | Samer Dadah', description: 'Dynamics 365, Business Central, AL, C#, APIs, Integration, TypeScript-SaaS, DevOps und AI-assisted Engineering.' }
  } else if (path === '/about') {
    content = aboutPage()
    meta = { title: 'Über mich | Samer Dadah', description: 'Dynamics-365-Entwickler in Köln: Geschäftsprozesse verstehen, Probleme erkennen und eigenständige Softwarelösungen entwickeln.' }
  } else if (path === '/contact') {
    content = contactPage()
    meta = { title: 'Kontakt | Samer Dadah', description: 'Kontakt zu Samer Dadah für Business Central, Dynamics 365, Integrationen und Produktentwicklung.' }
  } else content = notFoundPage()

  appRoot.innerHTML = content
  setMeta(meta, path)
  applyThemeIcon()
  wireNavigation()
  wireTheme()
  wireMobileMenu()
  wireReveal()
  wireStage()
  wireContact()
  wireFlows(appRoot)
  window.scrollTo({ top: 0, behavior: 'auto' })
}

function wireNavigation(): void {
  document.querySelectorAll<HTMLAnchorElement>('a[data-link]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
      event.preventDefault()
      const url = new URL(link.href)
      if (url.origin !== window.location.origin) return
      window.history.pushState({}, '', url.pathname)
      render()
      document.querySelector<HTMLElement>('#main')?.focus({ preventScroll: true })
    })
  })
}

// ---- Theme -------------------------------------------------------------------------------

function preferredTheme(): 'light' | 'dark' {
  const saved = localStorage.getItem('theme')
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function setTheme(theme: 'light' | 'dark'): void {
  document.documentElement.dataset.theme = theme
  localStorage.setItem('theme', theme)
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (meta) meta.content = theme === 'dark' ? '#14171a' : '#faf9f8'
  applyThemeIcon()
}

function applyThemeIcon(): void {
  const theme = (document.documentElement.dataset.theme as 'light' | 'dark' | undefined) ?? preferredTheme()
  document.documentElement.dataset.theme = theme
  const toggle = document.querySelector<HTMLButtonElement>('#theme-toggle')
  if (toggle) {
    toggle.innerHTML = theme === 'dark' ? icon('sun', 20) : icon('moon', 20)
    toggle.setAttribute('aria-label', theme === 'dark' ? 'Hellen Modus aktivieren' : 'Dunklen Modus aktivieren')
  }
}

function wireTheme(): void {
  document.querySelector<HTMLButtonElement>('#theme-toggle')?.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')
  })
}

function wireMobileMenu(): void {
  const button = document.querySelector<HTMLButtonElement>('#mobile-menu-button')
  const nav = document.querySelector<HTMLElement>('#mobile-nav')
  if (!button || !nav) return
  button.addEventListener('click', () => {
    const opening = nav.hidden
    nav.hidden = !opening
    button.innerHTML = opening ? icon('close', 22) : icon('menu', 22)
    button.setAttribute('aria-expanded', String(opening))
    button.setAttribute('aria-label', opening ? 'Menü schließen' : 'Menü öffnen')
  })
}

// ---- Interaktion ---------------------------------------------------------------------------

function wireReveal(): void {
  const items = document.querySelectorAll<HTMLElement>('.reveal')
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('visible'))
    return
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible')
        observer.unobserve(entry.target)
      }
    })
  }, { threshold: 0.06 })
  items.forEach((item) => observer.observe(item))
}

function wireStage(): void {
  const root = document.querySelector<HTMLElement>('[data-stage-root]')
  if (!root) return
  const items = Array.from(root.querySelectorAll<HTMLElement>('.stage-item'))
  const activate = (slug: string) => {
    items.forEach((item) => {
      const button = item.querySelector<HTMLButtonElement>('.stage-btn')
      const on = button?.dataset.stage === slug
      item.classList.toggle('is-active', on)
      button?.setAttribute('aria-expanded', String(on))
    })
  }
  items.forEach((item) => {
    const button = item.querySelector<HTMLButtonElement>('.stage-btn')
    if (!button) return
    const slug = button.dataset.stage ?? ''
    button.addEventListener('click', () => activate(slug))
    button.addEventListener('mouseenter', () => { if (window.matchMedia('(hover: hover) and (min-width: 960px)').matches) activate(slug) })
    button.addEventListener('focus', () => { if (window.matchMedia('(min-width: 960px)').matches) activate(slug) })
  })
}

function toast(message: string): void {
  const el = document.querySelector<HTMLElement>('#toast')
  if (!el) return
  el.textContent = message
  el.classList.add('show')
  window.setTimeout(() => el.classList.remove('show'), 2600)
}

function wireContact(): void {
  document.querySelector<HTMLButtonElement>('#copy-email')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      toast('E-Mail-Adresse kopiert.')
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  })

  document.querySelector<HTMLFormElement>('#contact-form')?.addEventListener('submit', (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget as HTMLFormElement)
    const name = String(form.get('name') ?? '')
    const company = String(form.get('company') ?? '')
    const sender = String(form.get('email') ?? '')
    const topic = String(form.get('topic') ?? 'Kontakt')
    const message = String(form.get('message') ?? '')
    const subject = `[Portfolio] ${topic}${company ? ` – ${company}` : ''}`
    const body = `Hallo Samer,\n\n${message}\n\nViele Grüße\n${name}${company ? `\n${company}` : ''}\n${sender}`
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    toast('E-Mail-Entwurf wird geöffnet.')
  })
}

window.addEventListener('popstate', render)
setTheme(preferredTheme())
render()
