// Business Flow Motion – eine gemeinsame Animationssprache für alle Produkt- und Projektszenen.
//
// Regeln, die für jede Szene gelten:
//  - Alle Szenen teilen ein Raster (520 × 320), eine Prozessschiene mit vier Schritten
//    und denselben Takt (ein Durchlauf = --flow-cycle, vier Stationen).
//  - Linien werden gezeichnet (stroke-dashoffset), Datenpunkte laufen mit konstanter
//    Geschwindigkeit entlang dieser Linien, Quadrate stehen für Objekte, Rauten für Prüfungen.
//  - Jede Szene hat genau eine Akzentfarbe (hell/dunkel).
//  - Ohne Bewegung (prefers-reduced-motion) zeigt jede Szene ihren fertigen Endzustand.

export type FlowMeta = { accent: [string, string]; steps: [string, string, string, string]; label: string }

type K = number | undefined

// Beginn der vier Stationen innerhalb eines Durchlaufs, in Prozent.
const START = [5, 24, 43, 62]

export function flowKeyframes(): string {
  let css = '@keyframes bfm-all{0%{opacity:0}3%{opacity:1}94%{opacity:1}99%,100%{opacity:0}}'
  css += '@keyframes bfm-prog{0%,4%{stroke-dashoffset:1}78%,100%{stroke-dashoffset:0}}'
  START.forEach((a, k) => {
    const b = a + 7
    const c = a + 13
    const e = a + 15
    css += `@keyframes bfm-r${k}{0%,${a}%{opacity:0;transform:translateY(8px)}${b}%,100%{opacity:1;transform:none}}`
    css += `@keyframes bfm-d${k}{0%,${a}%{stroke-dashoffset:1}${c}%,100%{stroke-dashoffset:0}}`
    css += `@keyframes bfm-t${k}{0%,${a}%{offset-distance:0%;opacity:0}${a + 1}%{opacity:1}${c}%{offset-distance:100%;opacity:1}${e}%,100%{offset-distance:100%;opacity:0}}`
    css += `@keyframes bfm-s${k}{0%,${a}%{transform:translate(0,0);opacity:0}${a + 1}%{opacity:1}${c}%{transform:translate(var(--dx,0),var(--dy,0));opacity:1}${e}%,100%{transform:translate(var(--dx,0),var(--dy,0));opacity:0}}`
    css += `@keyframes bfm-g${k}{0%,${a}%{transform:scale(var(--gx,1),var(--gy,1))}${c}%,100%{transform:none}}`
    css += `@keyframes bfm-p${k}{0%,${a}%{opacity:0;transform:scale(.4)}${b}%,100%{opacity:1;transform:none}}`
    css += `@keyframes bfm-n${k}{0%,${a}%{opacity:.42;fill:var(--f-soft)}${a + 2}%,${a + 17}%{opacity:1;fill:var(--flow)}${a + 21}%,100%{opacity:1;fill:var(--f-ink)}}`
    css += `@keyframes bfm-x${k}{0%,${a}%{opacity:1}${a + 4}%,100%{opacity:0}}`
    css += `@keyframes bfm-k${k}{0%,${a}%{fill:var(--f-bg);stroke:var(--f-line)}${a + 2}%,100%{fill:var(--flow);stroke:var(--flow)}}`
  })
  return css
}

let injected = false
export function injectFlowStyles(): void {
  if (injected || typeof document === 'undefined') return
  injected = true
  const style = document.createElement('style')
  style.id = 'bfm-keyframes'
  style.textContent = flowKeyframes()
  document.head.appendChild(style)
}

// ---- Bausteine -------------------------------------------------------------------------

const an = (k: K) => (k === undefined ? '' : ' f-anim')
const sty = (kind: string, k: K, extra = '') => {
  const parts = [k === undefined ? '' : `animation-name:bfm-${kind}${k}`, extra].filter(Boolean).join(';')
  return parts ? ` style="${parts}"` : ''
}

const box = (x: number, y: number, w: number, h: number, k?: K, c = '') =>
  `<rect class="f-box${an(k)} ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"${sty('r', k)}/>`
const bar = (x: number, y: number, w: number, k?: K, c = '') =>
  `<rect class="f-bar${an(k)} ${c}" x="${x}" y="${y}" width="${w}" height="5" rx="1"${sty('r', k)}/>`
const ln = (d: string, k?: K, c = '') => `<path class="f-line${an(k)} ${c}" d="${d}" pathLength="1"${sty('d', k)}/>`
const txt = (x: number, y: number, s: string, k?: K, c = '') =>
  `<text class="f-txt${an(k)} ${c}" x="${x}" y="${y}"${sty('r', k)}>${s}</text>`
const dia = (cx: number, cy: number, r: number, k?: K, c = '') =>
  `<path class="f-box f-dia${an(k)} ${c}" d="M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}Z"${sty('p', k)}/>`
const tick = (cx: number, cy: number, k?: K, c = '') =>
  `<path class="f-check${an(k)} ${c}" d="M${cx - 5} ${cy}l3.5 3.5L${cx + 6} ${cy - 5}"${sty('p', k)}/>`
const grp = (k: K, inner: string, kind = 'r', extra = '') =>
  `<g class="${k === undefined ? '' : 'f-anim'}"${sty(kind, k, extra)}>${inner}</g>`
const tok = (d: string, k: number) =>
  `<circle class="f-tok f-anim" r="4.5" cx="0" cy="0" style="offset-path:path('${d}');animation-name:bfm-t${k}"/>`
const scanY = (x: number, y: number, w: number, dy: number, k: number) =>
  `<rect class="f-scan f-anim" x="${x}" y="${y}" width="${w}" height="2" style="--dy:${dy}px;animation-name:bfm-s${k}"/>`
const scanX = (x: number, y: number, h: number, dx: number, k: number) =>
  `<rect class="f-scan f-anim" x="${x}" y="${y}" width="2" height="${h}" style="--dx:${dx}px;animation-name:bfm-s${k}"/>`
/** Wachsender Balken von links nach rechts. */
const grow = (x: number, y: number, w: number, h: number, k: number, c = '') =>
  `<rect class="f-fill f-anim ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="2" style="--gx:0;transform-origin:0% 50%;animation-name:bfm-g${k}"/>`
const growV = (x: number, y: number, w: number, h: number, k: number, c = '') =>
  `<rect class="f-fill f-anim ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="2" style="--gy:0;transform-origin:50% 100%;animation-name:bfm-g${k}"/>`

const doc = (x: number, y: number, w: number, h: number, k?: K, rows = 4) =>
  grp(
    k,
    box(x, y, w, h) +
      Array.from({ length: rows }, (_, i) => bar(x + 12, y + 16 + i * 18, i % 2 ? w - 44 : w - 28)).join(''),
  )

// ---- Prozessschiene --------------------------------------------------------------------

function rail(steps: string[]): string {
  const xs = [80, 200, 320, 440]
  return (
    `<path class="f-rail" d="M20 284H500"/>` +
    `<path class="f-prog f-anim" d="M20 284H500" pathLength="1" style="animation-name:bfm-prog;animation-timing-function:linear"/>` +
    xs
      .map(
        (x, i) =>
          `<rect class="f-tick f-anim" x="${x - 4}" y="280" width="8" height="8" style="animation-name:bfm-k${i}"/>` +
          `<text class="f-step f-anim" x="${x}" y="308" text-anchor="middle" style="animation-name:bfm-n${i}">${steps[i]}</text>`,
      )
      .join('')
  )
}

// ---- Szenen ----------------------------------------------------------------------------

type Scene = FlowMeta & { body: string }

const scenes: Record<string, Scene> = {
  // BC-Produkte -------------------------------------------------------------------------
  lesewerk: {
    accent: ['#0a8fa0', '#3fd0e0'],
    label: 'Ein Beleg wird erkannt, zugeordnet und als Einkaufsbeleg vorbereitet.',
    steps: ['EINGANG', 'ERKENNUNG', 'ZUORDNUNG', 'PRÜFEN'],
    body:
      grp(0, box(36, 36, 120, 184) + bar(48, 58, 50) + bar(48, 84, 88) + bar(48, 106, 60) + bar(48, 128, 88) + bar(48, 150, 70) + bar(48, 172, 88) + bar(48, 196, 50)) +
      txt(36, 26, 'PDF · SCAN · XML', 0) +
      scanY(40, 40, 112, 172, 1) +
      grp(1, ['84', '128', '172'].map((y) => `<rect class="f-hl" x="42" y="${Number(y) - 6}" width="104" height="16" rx="2"/>`).join('')) +
      grp(2, box(332, 36, 168, 184) + txt(346, 60, 'EINKAUFSBELEG') + [['Kreditor', 95], ['Artikel', 135], ['Betrag', 175]].map(([l, y]) => txt(346, Number(y) + 4, String(l), undefined, 'f-soft') + `<rect class="f-fill" x="408" y="${Number(y) - 4}" width="${l === 'Betrag' ? 56 : 76}" height="10" rx="1"/>`).join('')) +
      [[87, 95], [131, 135], [175, 175]].map(([a, b]) => ln(`M146 ${a}C240 ${a} 240 ${b} 332 ${b}`, 2)).join('') +
      [[87, 95], [131, 135], [175, 175]].map(([a, b]) => tok(`M146 ${a}C240 ${a} 240 ${b} 332 ${b}`, 2)).join('') +
      grp(3, dia(352, 244, 9, undefined, 'f-fillbox') + tick(352, 244) + txt(370, 249, 'SIE ENTSCHEIDEN', undefined, 'f-acc')),
  },
  projektwerk: {
    accent: ['#c2600a', '#ffa347'],
    label: 'Phasen, Aufgaben und Termine eines Projekts wachsen zu einem Zeitplan zusammen.',
    steps: ['PLANEN', 'AUFGABEN', 'ZEITPLAN', 'FORTSCHRITT'],
    body:
      ln('M130 46H500M130 46v8M204 46v8M278 46v8M352 46v8M426 46v8M500 46v8', 0) +
      grp(0, [['Planung', 84], ['Umsetzung', 122], ['Test', 160], ['Abnahme', 198]].map(([l, y]) => txt(36, Number(y) + 4, String(l), undefined, 'f-soft')).join('')) +
      grp(1, `<rect class="f-box" x="140" y="76" width="92" height="16" rx="2"/>`) +
      grp(1, `<rect class="f-box" x="240" y="114" width="112" height="16" rx="2"/>`) +
      grp(2, `<rect class="f-box" x="360" y="152" width="84" height="16" rx="2"/><rect class="f-box" x="420" y="190" width="64" height="16" rx="2"/>`) +
      ln('M232 84H236V122H240M352 122H356V160H360M444 160H448V198H452', 2) +
      grp(2, dia(496, 198, 9, undefined, 'f-fillbox')) +
      grow(140, 76, 92, 16, 3) + grow(240, 114, 68, 16, 3) +
      scanX(236, 56, 160, 120, 3) +
      grp(3, dia(46, 242, 7, undefined, 'f-fillbox') + txt(62, 247, 'IM PLAN', undefined, 'f-acc')),
  },
  workhub: {
    accent: ['#6247d9', '#a695ff'],
    label: 'Belege, Forderungen und Lieferungen eines Kunden laufen in einem Arbeitsbereich zusammen.',
    steps: ['KUNDE', 'BELEGE', 'BEDARF', 'ORIGINAL'],
    body:
      grp(0, box(170, 84, 180, 114) + txt(186, 108, 'KUNDE 360', undefined, 'f-acc') + txt(186, 134, 'Saldo', undefined, 'f-soft') + txt(186, 156, 'Überfällig', undefined, 'f-soft') + txt(186, 178, 'Kreditlimit', undefined, 'f-soft')) +
      grp(1, [['Angebote', 30, 40], ['Aufträge', 30, 108], ['Lieferungen', 30, 176], ['Rechnungen', 390, 40], ['Zahlungen', 390, 108], ['Mahnungen', 390, 176]].map(([l, x, y]) => box(Number(x), Number(y), 100, 32) + txt(Number(x) + 12, Number(y) + 20, String(l))).join('')) +
      [[130, 56, 170, 128], [130, 124, 170, 150], [130, 192, 170, 172], [390, 56, 350, 128], [390, 124, 350, 150], [390, 192, 350, 172]]
        .map(([a, b, c, d]) => ln(`M${a} ${b}C${(Number(a) + Number(c)) / 2} ${b} ${(Number(a) + Number(c)) / 2} ${d} ${c} ${d}`, 1)).join('') +
      [[130, 56, 170, 128], [130, 124, 170, 150], [130, 192, 170, 172], [390, 56, 350, 128], [390, 124, 350, 150], [390, 192, 350, 172]]
        .map(([a, b, c, d]) => tok(`M${a} ${b}C${(Number(a) + Number(c)) / 2} ${b} ${(Number(a) + Number(c)) / 2} ${d} ${c} ${d}`, 1)).join('') +
      grow(280, 129, 56, 8, 2) + grow(280, 151, 36, 8, 2, 'f-warnfill') + grow(280, 173, 46, 8, 2) +
      grp(2, `<circle class="f-warn" cx="494" cy="40" r="5"/>`) +
      ln('M260 198V232', 3) + tok('M260 198V232', 3) + grp(3, box(196, 232, 128, 28) + txt(210, 250, 'ORIGINALBELEG')),
  },
  'bc-scenario-factory': {
    accent: ['#1c6fcf', '#6cb4ff'],
    label: 'Aus gemeinsamen Stammdaten entstehen Belege, Buchungen und Zahlungen.',
    steps: ['STAMMDATEN', 'BELEGE', 'BUCHUNG', 'ZAHLUNG'],
    body:
      grp(0, [['Debitoren', 40], ['Kreditoren', 92], ['Artikel', 144]].map(([l, y]) => box(36, Number(y), 104, 32) + txt(48, Number(y) + 20, String(l))).join('') + dia(46, 22, 5, undefined, 'f-fillbox') + txt(58, 26, 'EIN SEED', undefined, 'f-soft')) +
      grp(1, box(190, 62, 104, 32) + txt(202, 82, 'Einkauf') + box(190, 124, 104, 32) + txt(202, 144, 'Verkauf')) +
      [['M140 108C165 108 165 78 190 78'], ['M140 160C165 160 165 82 190 82'], ['M140 56C165 56 165 140 190 140'], ['M140 160C165 160 165 144 190 144']].map(([d]) => ln(String(d), 1)).join('') +
      [['M140 108C165 108 165 78 190 78'], ['M140 56C165 56 165 140 190 140']].map(([d]) => tok(String(d), 1)).join('') +
      grp(2, dia(350, 108, 22, undefined, 'f-fillbox') + txt(350, 150, 'BC-BUCHUNG', undefined, 'f-mid') + box(412, 78, 88, 60) + txt(424, 100, 'Gebucht') + bar(424, 112, 56) + bar(424, 122, 40)) +
      ln('M294 78C320 78 322 100 332 104M294 140C320 140 322 116 332 112M372 108H412', 2) + tok('M294 78C320 78 322 100 332 104', 2) + tok('M372 108H412', 2) +
      ln('M456 138V176', 3) + tok('M456 138V176', 3) + grp(3, box(412, 176, 88, 32) + txt(424, 196, 'Zahlung') + tick(488, 192)),
  },
  'al-agentura': {
    accent: ['#6f8a00', '#cbe84f'],
    label: 'Eine bestehende Projektstruktur wird gelesen, ergänzt und für einen Coding-Agenten vorbereitet.',
    steps: ['ANALYSIEREN', 'VORSCHAU', 'BESTÄTIGEN', 'AGENT'],
    body:
      grp(0, box(36, 30, 262, 214) + txt(52, 56, 'mein-projekt/', undefined, 'f-mono') + txt(52, 78, '├─ app.json', undefined, 'f-mono f-soft') + txt(52, 100, '├─ src/', undefined, 'f-mono f-soft')) +
      scanY(40, 40, 254, 62, 0) +
      grp(1, [['├─ docs/', 122], ['├─ AGENTS.md', 144], ['├─ TODO.md', 166], ['└─ GETTING_STARTED.md', 188]].map(([l, y]) => `<rect class="f-new" x="46" y="${Number(y) - 14}" width="242" height="20" rx="2"/>` + txt(52, Number(y), String(l), undefined, 'f-mono')).join('')) +
      grp(2, box(322, 84, 178, 84) + txt(336, 108, 'Fehlende Dateien', undefined, 'f-mono') + txt(336, 124, 'anlegen?', undefined, 'f-mono') + `<rect class="f-btn" x="336" y="136" width="64" height="22" rx="2"/><text class="f-txt f-btntxt" x="368" y="151" text-anchor="middle">Anlegen</text>`) +
      grp(3, [122, 144, 166, 188].map((y) => `<rect class="f-fill" x="46" y="${y - 14}" width="242" height="20" rx="2"/>`).join('')) +
      ln('M290 166C340 166 360 196 392 208', 3) + tok('M290 166C340 166 360 196 392 208', 3) + grp(3, `<circle class="f-box" cx="412" cy="214" r="18"/><circle class="f-dot" cx="412" cy="214" r="5"/>` + txt(412, 250, 'AGENT', undefined, 'f-mid')),
  },
  'opos-match': {
    accent: ['#1d9a58', '#4fe08c'],
    label: 'Zahlungen und Rechnungen werden gegenübergestellt, zugeordnet und nach Bestätigung ausgeglichen.',
    steps: ['POSTEN', 'ANALYSE', 'VORSCHLAG', 'AUSGLEICH'],
    body:
      txt(36, 26, 'ZAHLUNGEN', 0, 'f-soft') + txt(364, 26, 'RECHNUNGEN', 0, 'f-soft') +
      grp(0, [['500,00 €', 44], ['400,00 €', 80], ['300,00 €', 116], ['299,74 €', 190]].map(([l, y]) => box(36, Number(y), 120, 28) + txt(48, Number(y) + 18, String(l))).join('') + box(364, 52, 120, 76) + txt(376, 72, 'R-1200') + txt(376, 108, '1.200,00 €', undefined, 'f-acc') + box(364, 190, 120, 28) + txt(376, 208, '299,74 €')) +
      [[58, 90], [94, 100], [130, 80], [58, 204], [204, 100], [94, 210]].map(([a, b]) => ln(`M156 ${a}C260 ${a} 260 ${b} 364 ${b}`, 1, 'f-faint')).join('') +
      [[58, 76], [94, 90], [130, 106], [204, 204]].map(([a, b]) => ln(`M156 ${a}C260 ${a} 260 ${b} 364 ${b}`, 2)).join('') +
      [[58, 76], [94, 90], [130, 106], [204, 204]].map(([a, b]) => tok(`M156 ${a}C260 ${a} 260 ${b} 364 ${b}`, 2)).join('') +
      grp(2, txt(260, 132, 'SAMMELZAHLUNG', undefined, 'f-mid f-acc') + txt(260, 188, 'EXAKT', undefined, 'f-mid f-acc')) +
      grp(3, tick(430, 150, undefined) + `<rect class="f-btn" x="196" y="236" width="128" height="26" rx="2"/><text class="f-txt f-btntxt" x="260" y="253" text-anchor="middle">Ausgleichen</text>` + txt(344, 253, 'SIE BESTÄTIGEN', undefined, 'f-soft')),
  },
  'stammdaten-import-framework': {
    accent: ['#0e9a88', '#3ee2c8'],
    label: 'Eine Datei wird hochgeladen, Spalten werden zugeordnet, ein Probelauf findet Fehler, dann folgt der Import.',
    steps: ['UPLOAD', 'MAPPING', 'PROBELAUF', 'IMPORT'],
    body:
      txt(36, 26, 'CSV', 0, 'f-soft') +
      grp(0, [['Kunde', 50], ['Ort', 96], ['Telefon', 142]].map(([l, y]) => box(36, Number(y), 110, 28) + txt(48, Number(y) + 18, String(l))).join('')) +
      grp(1, [['Stadt', 50], ['Name', 96], ['— ignorieren', 142]].map(([l, y], i) => box(212, Number(y), 110, 28, undefined, i === 2 ? 'f-dashed' : '') + txt(224, Number(y) + 18, String(l), undefined, i === 2 ? 'f-soft' : '')).join('')) +
      ln('M146 64C180 64 180 110 212 110M146 110C180 110 180 64 212 64', 1) + tok('M146 64C180 64 180 110 212 110', 1) + tok('M146 110C180 110 180 64 212 64', 1) +
      grp(2, box(362, 36, 138, 130) + txt(374, 56, 'PROBELAUF', undefined, 'f-soft') + [76, 100, 124, 148].map((y) => bar(374, y, 70)).join('') + [76, 100, 148].map((y) => tick(480, y + 2, undefined, 'f-ok')).join('') + grp(3, `<path class="f-warnmark" d="M480 120v4M480 128v1"/><rect class="f-warnrow" x="368" y="116" width="126" height="20" rx="2"/>`, 'x')) +
      scanY(366, 62, 130, 86, 2) +
      ln('M431 166V204', 3) + tok('M431 166V204', 3) + grp(3, tick(480, 126) + box(362, 204, 138, 52) + txt(374, 224, 'BUSINESS CENTRAL') + bar(374, 236, 90) + bar(374, 246, 60)),
  },

  // Bestehende Projekte ------------------------------------------------------------------
  wasserversorger: {
    accent: ['#1b7fb5', '#55c3f0'],
    label: 'Vom Messwert über Plausibilitätsprüfung und Tarif zur Abrechnung.',
    steps: ['MESSWERT', 'PRÜFUNG', 'TARIF', 'ABRECHNUNG'],
    body:
      grp(0, `<circle class="f-box" cx="92" cy="118" r="46"/><path class="f-line" d="M92 118L116 92" pathLength="1"/><circle class="f-dot" cx="92" cy="118" r="4"/>` + txt(92, 190, 'ABNAHMESTELLE', undefined, 'f-mid f-soft')) +
      ln('M138 118H204', 1) + tok('M138 118H204', 1) + grp(1, dia(226, 118, 20, undefined, 'f-fillbox') + tick(226, 118)) +
      ln('M246 118H292', 2) + tok('M246 118H292', 2) + grp(2, box(292, 66, 92, 104) + [88, 106, 124, 142].map((y, i) => bar(304, y, 68 - i * 12)).join('') + txt(338, 190, 'TARIF', undefined, 'f-mid f-soft')) +
      ln('M384 118H414', 3) + tok('M384 118H414', 3) + grp(3, box(414, 76, 84, 84) + bar(426, 94, 56) + bar(426, 110, 40) + txt(456, 148, '€', undefined, 'f-acc f-mid') + box(422, 192, 68, 26) + txt(456, 210, 'FIBU', undefined, 'f-mid')) + ln('M456 160V192', 3),
  },
  'crm-business-central-automation': {
    accent: ['#5b4bd1', '#a99dff'],
    label: 'Daten laufen zwischen CRM und Business Central in beide Richtungen.',
    steps: ['ÄNDERUNG', 'MAPPING', 'ÜBERGABE', 'ABGLEICH'],
    body:
      grp(0, box(36, 92, 112, 100) + txt(48, 114, 'CRM', undefined, 'f-acc') + bar(48, 128, 72) + bar(48, 144, 56) + bar(48, 160, 64) + box(372, 92, 112, 100) + txt(384, 114, 'BUSINESS CENTRAL', undefined, 'f-acc f-small') + bar(384, 128, 72) + bar(384, 144, 56) + bar(384, 160, 64)) +
      grp(1, dia(260, 142, 22, undefined, 'f-fillbox') + txt(260, 190, 'MAPPING', undefined, 'f-mid f-soft')) +
      ln('M148 118C200 70 320 70 372 118', 2) + tok('M148 118C200 70 320 70 372 118', 2) +
      ln('M372 166C320 214 200 214 148 166', 3) + tok('M372 166C320 214 200 214 148 166', 3) + grp(3, tick(260, 142)),
  },
  'business-central-prozesse': {
    accent: ['#c2600a', '#ffa347'],
    label: 'Ein Verkaufsvorgang läuft über Beleg und Buchung bis zum Versand.',
    steps: ['AUFTRAG', 'BELEG', 'BUCHUNG', 'VERSAND'],
    body:
      doc(36, 66, 100, 136, 0) + txt(86, 224, 'AUFTRAG', 0, 'f-mid f-soft') +
      ln('M136 134H210', 1) + tok('M136 134H210', 1) + txt(173, 122, 'BELEG', 1, 'f-mid f-acc') +
      doc(210, 66, 100, 136, 2) + grp(2, tick(260, 190) + txt(260, 224, 'BUCHUNG', undefined, 'f-mid f-soft')) +
      ln('M310 134H384', 3) + tok('M310 134H384', 3) + doc(384, 66, 100, 136, 3) + txt(434, 224, 'VERSAND', 3, 'f-mid f-soft'),
  },
  'zeiterfassung-business-central': {
    accent: ['#0e8a7d', '#4fd8c4'],
    label: 'Arbeitszeiten werden erfasst, geprüft, Projekten zugeordnet und ausgewertet.',
    steps: ['ERFASSEN', 'PRÜFEN', 'ZUORDNEN', 'AUSWERTEN'],
    body:
      grp(0, [['08:00', 52], ['10:30', 96], ['13:00', 140]].map(([l, y]) => box(36, Number(y), 200, 32) + txt(48, Number(y) + 20, String(l), undefined, 'f-soft')).join('')) +
      grow(100, 62, 80, 12, 0) + grow(100, 106, 110, 12, 0) + grow(100, 150, 60, 12, 0) +
      grp(1, [68, 112, 156].map((y) => tick(222, y)).join('')) +
      grp(2, box(336, 52, 164, 32) + txt(348, 72, 'Projekt A') + box(336, 96, 164, 32) + txt(348, 116, 'Projekt B')) + ln('M236 68C290 68 290 68 336 68M236 112C290 112 290 112 336 112', 2) + tok('M236 68H336', 2) + tok('M236 112H336', 2) +
      [['336', 190, 44], ['376', 160, 74], ['416', 140, 94], ['456', 174, 60]].map(([x, y, h]) => growV(Number(x), Number(y) - 2, 28, Number(h), 3)).join('') + txt(336, 252, 'AUSWERTUNG', 3, 'f-soft'),
  },
  datenmigration: {
    accent: ['#3d6fd8', '#86a8ff'],
    label: 'Daten aus mehreren Quellen werden zugeordnet, geprüft und strukturiert übernommen.',
    steps: ['QUELLEN', 'MAPPING', 'VALIDIERUNG', 'ÜBERNAHME'],
    body:
      grp(0, [44, 100, 156].map((y, i) => box(36, y, 92, 44) + bar(48, y + 14, 60) + bar(48, y + 26, i === 1 ? 40 : 52)).join('') + txt(82, 224, 'QUELLEN', undefined, 'f-mid f-soft')) +
      [66, 122, 178].map((y) => ln(`M128 ${y}C180 ${y} 190 122 232 122`, 1)).join('') + [66, 178].map((y) => tok(`M128 ${y}C180 ${y} 190 122 232 122`, 1)).join('') +
      grp(1, dia(258, 122, 26, undefined, 'f-fillbox')) + grp(2, tick(258, 122)) +
      ln('M284 122H362', 2) + tok('M284 122H362', 2) +
      grp(2, box(362, 52, 128, 140) + [72, 92, 112, 132, 152, 172].map((y) => bar(374, y, y % 40 ? 90 : 64)).join('')) + scanY(366, 58, 120, 120, 2) +
      [72, 92, 112, 132, 152, 172].map((y) => grow(372, y - 1, 104, 7, 3)).join(''),
  },
  'commerce-crm-platform': {
    accent: ['#b0398a', '#f08bd0'],
    label: 'Mehrere Shops, Produkte und CRM sind über eine gemeinsame API verbunden.',
    steps: ['SHOPS', 'PRODUKTE', 'CRM', 'API'],
    body:
      grp(0, box(36, 40, 110, 40) + txt(48, 64, 'Shop A') + box(374, 40, 110, 40) + txt(386, 64, 'Shop B') + box(204, 110, 112, 60) + txt(260, 146, 'API', undefined, 'f-mid f-acc')) +
      ln('M146 60C190 60 200 120 204 130M374 60C330 60 320 120 316 130', 0) +
      grp(1, box(36, 196, 110, 40) + txt(48, 220, 'Produkte')) + ln('M146 216C190 216 200 160 224 170', 1) +
      grp(2, box(374, 196, 110, 40) + txt(386, 220, 'CRM')) + ln('M374 216C330 216 320 160 296 170', 2) +
      tok('M146 60C190 60 200 120 204 130', 3) + tok('M374 60C330 60 320 120 316 130', 3) + tok('M146 216C190 216 200 160 224 170', 3) + tok('M374 216C330 216 320 160 296 170', 3),
  },
  'api-testautomatisierung': {
    accent: ['#3b8f2a', '#86e063'],
    label: 'Ein Request durchläuft mehrere Prüfungen, das Ergebnis fließt in die Regression.',
    steps: ['REQUEST', 'PRÜFEN', 'ERGEBNIS', 'REGRESSION'],
    body:
      grp(0, box(36, 100, 110, 44) + txt(48, 127, 'REQUEST')) + ln('M146 122H206', 0) + tok('M146 122H206', 0) +
      grp(1, box(206, 40, 150, 180) + [['Status', 74], ['Schema', 118], ['Daten', 162], ['Zeit', 200]].slice(0, 3).map(([l, y]) => txt(222, Number(y) + 4, String(l), undefined, 'f-soft') + `<rect class="f-fill" x="282" y="${Number(y) - 4}" width="40" height="10" rx="1"/>`).join('')) +
      grp(1, tick(338, 74)) + grp(2, tick(338, 118) + tick(338, 162)) + scanY(212, 50, 138, 150, 1) +
      ln('M356 122H408', 2) + tok('M356 122H408', 2) + grp(2, box(408, 100, 80, 44) + txt(448, 127, 'OK', undefined, 'f-mid f-acc')) +
      ln('M448 144V196H281', 3, 'f-dashed') + tok('M448 144V196H281', 3),
  },
}

export function flowMeta(id: string): FlowMeta | undefined {
  const scene = scenes[id]
  return scene ? { accent: scene.accent, steps: scene.steps, label: scene.label } : undefined
}

export function hasFlow(id: string): boolean {
  return id in scenes
}

/** Liefert die Szene als SVG. `hidden` blendet sie für Bühnen mit mehreren Szenen aus. */
export function flowScene(id: string, extraClass = ''): string {
  const scene = scenes[id]
  if (!scene) return ''
  const [light, dark] = scene.accent
  return `<svg class="bfm ${extraClass}" viewBox="0 0 520 320" role="img" aria-label="${scene.label}" style="--flow-l:${light};--flow-d:${dark}" data-flow="${id}">
    <g class="f-anim bfm-all" style="animation-name:bfm-all">${scene.body}${rail(scene.steps)}</g>
  </svg>`
}

/** Startet/pausiert Szenen nur im sichtbaren Bereich und respektiert reduzierte Bewegung. */
let flowObserver: IntersectionObserver | undefined
export function wireFlows(root: ParentNode = document): void {
  injectFlowStyles()
  const svgs = root.querySelectorAll<SVGElement>('svg.bfm')
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  flowObserver?.disconnect()
  if (reduce) return
  if (!('IntersectionObserver' in window)) {
    svgs.forEach((svg) => svg.classList.add('is-live'))
    return
  }
  flowObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.target.classList.toggle('is-live', entry.isIntersecting))
  }, { rootMargin: '80px' })
  svgs.forEach((svg) => flowObserver?.observe(svg))
}
