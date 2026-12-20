// Fluent Business Motion – gemeinsame Bewegungs-, Licht- und Materialsprache.
// Szenen sind freistehende SVG-Kompositionen (kein Container, keine Fläche) aus isometrischen
// Glasobjekten und Lichtimpulsen. Zeitsteuerung per SMIL (ein 12-Sekunden-Zyklus), Pausieren
// außerhalb des Sichtbereichs per IntersectionObserver.

const CY = 12
/** Zeitpunkt, an dem alle Szenen ihr Ergebnis zeigen (reduzierte Bewegung, Vorschau). */
const REST = 8.8
const K = 0.866

export type Hue = 'teal' | 'blue' | 'green' | 'petrol' | 'amber' | 'white'
const HEX: Record<Hue, string> = { teal: '#22c3b7', blue: '#3d8bf2', green: '#4fcf6e', petrol: '#1b8296', amber: '#ffab40', white: '#ffffff' }
const EASE = '.4 0 .2 1'

// ---- Material-Definitionen (einmal pro Seite) ------------------------------------------------

export function flowDefs(): string {
  const hues = Object.keys(HEX) as Hue[]
  const body = hues.map((h) => {
    const c = HEX[h]
    return `
    <linearGradient id="gt-${h}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" style="stop-opacity:var(--sheen)"/><stop offset=".55" stop-color="${c}" style="stop-opacity:var(--o1)"/><stop offset="1" stop-color="${c}" style="stop-opacity:var(--o2)"/></linearGradient>
    <linearGradient id="gl-${h}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" style="stop-opacity:var(--of1)"/><stop offset="1" stop-color="${c}" style="stop-opacity:var(--of2)"/></linearGradient>
    <linearGradient id="gr-${h}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" style="stop-opacity:var(--or1)"/><stop offset="1" stop-color="${c}" style="stop-opacity:var(--or2)"/></linearGradient>
    <radialGradient id="o-${h}" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${c}" style="stop-opacity:var(--orb)"/></radialGradient>
    <radialGradient id="h-${h}"><stop offset="0" stop-color="${c}" stop-opacity=".85"/><stop offset=".45" stop-color="${c}" stop-opacity=".25"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
  }).join('')
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${body}
    <radialGradient id="shadow"><stop offset="0" stop-color="var(--shadow-c)" style="stop-opacity:var(--shadow-o)"/><stop offset="1" stop-color="var(--shadow-c)" stop-opacity="0"/></radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22c3b7" stop-opacity="0"/><stop offset=".6" stop-color="#22c3b7" stop-opacity=".5"/><stop offset="1" stop-color="#22c3b7" stop-opacity=".1"/></linearGradient>
  </defs></svg>`
}

// ---- Zeitachse ---------------------------------------------------------------------------------

const n2 = (n: number) => String(Math.round(n * 100) / 100)

function track(attr: string, steps: Array<[number, string | number]>, tag = 'animate', extra = ''): string {
  const s = [...steps].sort((a, b) => a[0] - b[0])
  if (s[0][0] > 0) s.unshift([0, s[0][1]])
  if (s[s.length - 1][0] < CY) s.push([CY, s[s.length - 1][1]])
  const kt = s.map(([t]) => n2(Math.min(t, CY) / CY)).join(';')
  const vals = s.map(([, v]) => v).join(';')
  const sp = s.slice(1).map(() => EASE).join(';')
  return `<${tag} attributeName="${attr}" ${extra} dur="${CY}s" repeatCount="indefinite" calcMode="spline" keyTimes="${kt}" keySplines="${sp}" values="${vals}"/>`
}

type Rev = { t: number; d?: number; out?: number; from?: [number, number]; m?: number; md?: number; fade?: number }

/** Objekt erscheint (und wandert bei Bedarf an seinen Platz), löst sich am Ende des Zyklus auf. */
function R(inner: string, o: Rev): string {
  const d = o.fade ?? 0.8
  const out = o.out ?? 10.6
  const [fx, fy] = o.from ?? [0, 14]
  const m = o.m ?? o.t
  const md = o.md ?? 1.1
  const op = track('opacity', [[0, 0], [o.t, 0], [o.t + d, 1], [out, 1], [out + 0.8, 0]])
  const tr = track('transform', [[0, `${fx} ${fy}`], [m, `${fx} ${fy}`], [m + md, '0 0'], [out, '0 0'], [out + 0.8, '0 -8']], 'animateTransform', 'type="translate"')
  return `<g opacity="0">${op}${tr}${inner}</g>`
}

/** Dauerhaftes, ruhiges Schweben. */
function F(inner: string, amp = 4, per = 6, off = 0): string {
  return `<g><animateTransform attributeName="transform" type="translate" dur="${per}s" begin="${-off}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" values="0 0;0 ${-amp};0 0"/>${inner}</g>`
}

// ---- Geometrie ---------------------------------------------------------------------------------

type Pt = [number, number]
const pt = (p: Pt) => `${n2(p[0])},${n2(p[1])}`
const pts = (ps: Pt[]) => ps.map(pt).join(' ')
/** Rechteck der isometrischen Grundebene, Anker = Bildschirmmitte. */
function quad(sx: number, sy: number, gx: number, gy: number, w: number, d: number): Pt[] {
  const c = (dx: number, dy: number): Pt => [sx + (gx + dx - gy - dy) * K, sy + (gx + dx + gy + dy) / 2]
  return [c(-w / 2, -d / 2), c(w / 2, -d / 2), c(w / 2, d / 2), c(-w / 2, d / 2)]
}
const poly = (ps: Pt[], face: 't' | 'l' | 'r', hue: Hue) => `<polygon class="e" fill="url(#g${face}-${hue})" points="${pts(ps)}"/>`

/** Dünne Glasfläche. */
const pane = (sx: number, sy: number, w: number, d: number, hue: Hue = 'teal') => poly(quad(sx, sy, 0, 0, w, d), 't', hue)
/** Glasblock mit Dicke. */
function slab(sx: number, sy: number, w: number, d: number, h: number, hue: Hue = 'teal'): string {
  const t = quad(sx, sy, 0, 0, w, d)
  const l: Pt[] = [t[3], t[2], [t[2][0], t[2][1] + h], [t[3][0], t[3][1] + h]]
  const r: Pt[] = [t[1], t[2], [t[2][0], t[2][1] + h], [t[1][0], t[1][1] + h]]
  return poly(l, 'l', hue) + poly(r, 'r', hue) + poly(t, 't', hue)
}
const cube = (sx: number, sy: number, s: number, hue: Hue = 'teal') => slab(sx, sy - s / 2, s, s, s, hue)
const shade = (sx: number, sy: number, r = 60) => `<ellipse cx="${n2(sx)}" cy="${n2(sy)}" rx="${n2(r)}" ry="${n2(r * 0.42)}" fill="url(#shadow)"/>`
const RATIOS = [0.82, 0.6, 0.72, 0.45, 0.66, 0.5]
function rowGeom(w: number, d: number, i: number, n: number, from = 0.18): [number, number, number] {
  const len = d * RATIOS[i % RATIOS.length] * 0.9
  const gy = -d / 2 + d * 0.08 + len / 2
  const gx = -w / 2 + w * (from + (i * (1 - from * 2)) / Math.max(n - 1, 1))
  return [gx, gy, len]
}
/** Zeilen auf einer Fläche (Text-Andeutung). */
function rows(sx: number, sy: number, w: number, d: number, n: number, hue: Hue = 'white'): string {
  let out = ''
  for (let i = 0; i < n; i++) {
    const [gx, gy, len] = rowGeom(w, d, i, n)
    out += `<polygon class="rw" fill="url(#gt-${hue})" points="${pts(quad(sx, sy, gx, gy, w * 0.07, len))}"/>`
  }
  return out
}
/** Eine hervorgehobene Zeile (Licht). */
function lit(sx: number, sy: number, w: number, d: number, i: number, n: number, hue: Hue = 'teal'): string {
  const [gx, gy, len] = rowGeom(w, d, i, n)
  return `<polygon class="lit" fill="${HEX[hue]}" points="${pts(quad(sx, sy, gx, gy, w * 0.13, len + 4))}"/>`
}
const orb = (sx: number, sy: number, r: number, hue: Hue = 'teal') =>
  `<g><circle cx="${n2(sx)}" cy="${n2(sy)}" r="${r * 2.6}" fill="url(#h-${hue})" opacity=".55"/><circle cx="${n2(sx)}" cy="${n2(sy)}" r="${r}" fill="url(#o-${hue})"/><circle cx="${n2(sx - r * 0.3)}" cy="${n2(sy - r * 0.35)}" r="${r * 0.25}" fill="#fff" opacity=".85"/></g>`
const glow = (sx: number, sy: number, r: number, hue: Hue = 'teal', o = 0.5) => `<circle cx="${n2(sx)}" cy="${n2(sy)}" r="${r}" fill="url(#h-${hue})" opacity="${o}"/>`
const tick = (sx: number, sy: number, s = 1, hue: Hue = 'green') => `<path class="tk" stroke="${HEX[hue]}" d="M${n2(sx - 6 * s)} ${n2(sy)}l${n2(4.6 * s)} ${n2(4.8 * s)} ${n2(8.6 * s)} ${n2(-10 * s)}"/>`
const lab = (sx: number, sy: number, text: string) => `<text class="sl-t" x="${n2(sx)}" y="${n2(sy)}" text-anchor="middle">${text}</text>`
const ring = (sx: number, sy: number, rx: number, hue: Hue = 'teal') => `<ellipse class="rg" cx="${n2(sx)}" cy="${n2(sy)}" rx="${n2(rx)}" ry="${n2(rx / 2)}" stroke="${HEX[hue]}"/>`

/** Gebogene Lichtbahn zwischen zwei Bildschirmpunkten. */
function arc(a: Pt, b: Pt, lift = 40): string {
  return `M${pt(a)} Q${n2((a[0] + b[0]) / 2)},${n2((a[1] + b[1]) / 2 - lift)} ${pt(b)}`
}
const line = (a: Pt, b: Pt) => `M${pt(a)} L${pt(b)}`

/** Sichtbare Verbindung, die sich zeichnet. */
function link(d: string, t0: number, t1: number, hue: Hue = 'teal', out = 10.6): string {
  const op = track('opacity', [[0, 0], [t0, 0], [t0 + 0.1, 1], [out, 1], [out + 0.8, 0]])
  const dash = track('stroke-dashoffset', [[0, 1], [t0, 1], [t1, 0], [out + 0.8, 0]])
  return `<path class="lk" d="${d}" pathLength="1" stroke="${HEX[hue]}" opacity="0" stroke-dasharray="1" stroke-dashoffset="1">${op}${dash}</path>`
}

/** Lichtimpuls entlang einer Bahn. */
function pulse(d: string, t0: number, t1: number, hue: Hue = 'teal', r = 6): string {
  const kt = `0;${n2(t0 / CY)};${n2(t1 / CY)};1`
  const op = track('opacity', [[0, 0], [t0, 0], [t0 + 0.2, 1], [t1 - 0.2, 1], [t1, 0]])
  return `<g opacity="0">${op}<circle r="${r * 2.8}" fill="url(#h-${hue})"/><circle r="${r * 0.55}" fill="#fff"/><animateMotion dur="${CY}s" repeatCount="indefinite" path="${d}" keyPoints="0;0;1;1" keyTimes="${kt}" calcMode="spline" keySplines="0 0 1 1;.5 0 .25 1;0 0 1 1"/></g>`
}

/** Senkrechter Lichtschnitt, der über eine Fläche fährt. */
function sweep(sx: number, sy: number, w: number, d: number, h: number, t0: number, t1: number, hue: Hue = 'teal'): string {
  const base = quad(sx, sy, 0, 0, w, d)
  const a = base[0]
  const b = base[1]
  const p: Pt[] = [a, b, [b[0], b[1] - h], [a[0], a[1] - h]]
  const op = track('opacity', [[0, 0], [t0, 0], [t0 + 0.3, 1], [t1 - 0.3, 1], [t1, 0]])
  const tr = track('transform', [[0, '0 0'], [t0, '0 0'], [t1, `${n2(-d * K)} ${n2(d / 2)}`]], 'animateTransform', 'type="translate"')
  return `<g opacity="0">${op}${tr}<polygon class="bm" fill="url(#beam)" points="${pts(p)}"/><path class="bm-l" stroke="${HEX[hue]}" d="M${pt(a)} L${pt(b)}"/></g>`
}

const spin = (inner: string, cx: number, cy: number, per: number) =>
  `<g><animateTransform attributeName="transform" type="rotate" dur="${per}s" repeatCount="indefinite" values="0 ${cx} ${cy};360 ${cx} ${cy}"/>${inner}</g>`

// ---- Szenen --------------------------------------------------------------------------------------

type Scene = { label: string; hue: Hue; content: () => string }
const sce: Record<string, Scene> = {}
const bg = (hue: Hue, y = 215, r = 210, o = 0.3) => R(glow(320, y, r, hue, o), { t: 0, fade: 2, from: [0, 0] })

// Lesewerk – Dokumente werden erfasst und in einen strukturierten Einkaufsbeleg überführt.
sce.lesewerk = {
  label: 'Dokumente werden erkannt und in einen Einkaufsbeleg überführt', hue: 'teal',
  content: () => {
    const docs: Array<[number, number, number]> = [[132, 262, 0.2], [146, 232, 0.7], [160, 202, 1.2]]
    const top = docs[2]
    const hits = [0, 1, 2, 3]
    const tx = 486
    const ty = 250
    return `
    ${bg('teal')}
    ${docs.map(([x, y, t], i) => R(`${shade(x, y + 44, 62)}${pane(x, y, 82, 112, i === 2 ? 'teal' : 'white')}${rows(x, y, 82, 112, 5, 'white')}`, { t, from: [-40, -70], md: 1.4 })).join('')}
    ${sweep(top[0], top[1], 82, 112, 52, 2.4, 4.8)}
    ${hits.map((h, i) => R(lit(top[0], top[1], 82, 112, h, 5, 'teal'), { t: 3 + i * 0.55, from: [0, 0], fade: 0.5 })).join('')}
    ${R(`${shade(tx, ty + 30, 92)}${slab(tx, ty, 118, 112, 12, 'teal')}${pane(tx, ty - 12, 118, 112, 'white')}`, { t: 1.8, from: [30, -10], md: 1.2 })}
    ${hits.map((_, i) => R(`<polygon class="rw" fill="url(#gt-white)" points="${pts(quad(tx, ty - 12, -34 + i * 24, 4, 12, 78 - (i % 2) * 24))}"/>`, { t: 4.2 + i * 0.55, from: [0, 0], fade: 0.5 })).join('')}
    ${hits.map((h, i) => pulse(arc([top[0] + 6 + h * 8, top[1] - 8 - h * 3], [tx - 30 + i * 18, ty - 22 + i * 8], 70), 3.2 + i * 0.55, 4.6 + i * 0.55, h % 2 ? 'blue' : 'teal', 5)).join('')}
    ${R(`${orb(tx + 74, ty - 62, 12, 'green')}${tick(tx + 74, ty - 61, 1, 'white')}`, { t: 7, from: [0, 12] })}
    ${R(lab(tx, ty + 92, 'Einkaufsbeleg · zur Prüfung'), { t: 7.4, from: [0, 0] })}`
  },
}

// Projektwerk – Aufgaben, Zeitachse und Meilensteine bilden eine Projektstruktur.
sce.projektwerk = {
  label: 'Aufgaben und Meilensteine verbinden sich zu einer Projektstruktur', hue: 'blue',
  content: () => {
    const W = [120, 90, 140, 100]
    const O = [-30, 20, -10, 30]
    const lanes: Array<[number, number, number, number]> = W.map((w, i) => [360 - 31 * i + K * (O[i] ?? 0), 120 + 22 * i + 0.5 * (O[i] ?? 0), w, 1 + i * 0.6])
    const ms: Array<[number, number, number]> = lanes.map(([x, y, w, t], i) => [x + (K * w) / 2 + 8, y + w / 4 - 22, t + 2.6 + i * 0.2])
    return `
    ${bg('blue', 215, 220)}
    ${lanes.map(([x, y, w, t], i) => R(`${shade(x, y + 22, 44)}${slab(x, y, w, 22, 12, i % 2 ? 'teal' : 'blue')}`, { t, from: [-60, -20], md: 1.3 })).join('')}
    ${link(line([ms[0][0], ms[0][1]], [ms[3][0], ms[3][1]]), 4.6, 6.4, 'blue')}
    ${ms.map(([x, y, t], i) => R(`${glow(x, y, 36, 'blue', 0.55)}${cube(x, y, 20, i === 3 ? 'green' : 'blue')}`, { t, from: [0, -30], md: 0.9 })).join('')}
    ${pulse(line([ms[0][0], ms[0][1]], [ms[3][0], ms[3][1]]), 6.2, 8.2, 'green', 6)}
    ${R(`${orb(ms[3][0] + 6, ms[3][1] - 46, 12, 'green')}${tick(ms[3][0] + 6, ms[3][1] - 45, 1, 'white')}`, { t: 7.6, from: [0, 12] })}
    ${R(lab(320, 372, 'Projektfortschritt'), { t: 7.4, from: [0, 0] })}`
  },
}

// WorkHub – verteilte Informationen laufen im Kundenobjekt zusammen.
sce.workhub = {
  label: 'Verteilte Geschäftsinformationen laufen im Kundenobjekt zusammen', hue: 'green',
  content: () => {
    const sat: Array<[number, number, Hue, number, [number, number]]> = [[140, 120, 'blue', 1.0, [-90, -50]], [500, 120, 'teal', 1.5, [90, -50]], [130, 300, 'teal', 2.0, [-90, 40]], [510, 300, 'green', 2.5, [90, 40]]]
    return `
    ${bg('green', 225, 220)}
    ${R(`${shade(320, 310, 96)}${cube(320, 240, 76, 'green')}${orb(320, 222, 9, 'white')}`, { t: 0.4, from: [0, 20] })}
    ${sat.map(([x, y, h, t, f]) => R(F(`${shade(x, y + 34, 48)}${pane(x, y, 72, 72, h)}${rows(x, y, 72, 72, 3, 'white')}`, 4, 5 + t, t), { t, from: f, md: 1.5 })).join('')}
    ${sat.map(([x, y], i) => link(arc([x, y], [320, 216], 34), 5 + i * 0.3, 6.4 + i * 0.3, 'green')).join('')}
    ${sat.map(([x, y, , t], i) => pulse(arc([x, y], [320, 216], 34), t + 1.6, t + 3.2, i % 2 ? 'teal' : 'green', 6)).join('')}
    ${R(`${ring(320, 300, 130, 'green')}${ring(320, 300, 168, 'teal')}`, { t: 6.4, from: [0, 0], fade: 1.2 })}
    ${R(lab(320, 384, 'Eine zusammenhängende Kundenübersicht'), { t: 7.4, from: [0, 0] })}`
  },
}

// BC Scenario Factory – aus einem Ursprung entsteht ein vollständiges Geschäftsszenario.
sce['bc-scenario-factory'] = {
  label: 'Aus einem Ursprung entstehen Stammdaten, Belege, Buchungen und Zahlungen', hue: 'teal',
  content: () => {
    const md: Array<[number, number, Hue]> = [[170, 112, 'teal'], [320, 98, 'blue'], [470, 112, 'green']]
    const docs: Array<[number, number, number]> = [[190, 214, 3.2], [320, 208, 3.7], [450, 214, 4.2]]
    return `
    ${bg('teal', 200, 230)}
    ${R(`${glow(320, 44, 40, 'teal', 0.8)}${orb(320, 44, 13, 'teal')}`, { t: 0.2, from: [0, -10] })}
    ${md.map(([x, y, h], i) => link(arc([320, 50], [x, y - 16], 18 + i), 1.0 + i * 0.3, 2.2 + i * 0.3, h)).join('')}
    ${md.map(([x, y, h], i) => pulse(arc([320, 50], [x, y - 16], 18 + i), 1.0 + i * 0.3, 2.2 + i * 0.3, h, 5)).join('')}
    ${md.map(([x, y, h], i) => R(`${shade(x, y + 28, 34)}${cube(x, y, 38, h)}`, { t: 1.8 + i * 0.3, from: [0, -30], md: 0.9 })).join('')}
    ${docs.map(([x, y, t]) => R(`${shade(x, y + 34, 44)}${pane(x, y, 66, 66, 'white')}${rows(x, y, 66, 66, 3, 'white')}`, { t, from: [0, -50], md: 1.2 })).join('')}
    ${docs.map(([x, y, t], i) => link(line([md[i][0], md[i][1] + 24], [x, y - 28]), t, t + 0.9, md[i][2])).join('')}
    ${docs.map(([x, y], i) => R(`${shade(x, y + 128, 44)}${slab(x, y + 108, 66, 66, 10, 'green')}${rows(x, y + 100, 66, 66, 3, 'white')}`, { t: 5.4 + i * 0.4, from: [0, -60], md: 1.1 })).join('')}
    ${docs.map(([x, y], i) => pulse(line([x, y + 26], [x, y + 84]), 5 + i * 0.4, 5.9 + i * 0.4, 'green', 5)).join('')}
    ${R(`${orb(240, 392, 9, 'amber')}${orb(400, 392, 9, 'green')}${link(line([250, 392], [390, 392]), 7.2, 8.2, 'green')}`, { t: 7, from: [0, 10] })}
    ${pulse(line([250, 392], [390, 392]), 7.2, 8.4, 'green', 5)}`
  },
}

// AL Agentura – vom vorbereiteten Projekt über Ticket, Kontext und Agent bis zu Quality Gates und Abnahme.
sce['al-agentura'] = {
  label: 'Aus einem vorbereiteten AL-Projekt entsteht ein Ticket mit passendem Kontext, geht an einen Coding-Agenten, durchläuft Quality Gates und wird abgenommen', hue: 'teal',
  content: () => {
    const top = 136
    const low = 290
    const agents: Array<[number, number, Hue]> = [[492, 262, 'blue'], [540, 290, 'amber'], [492, 318, 'green']]
    const gates = [272, 320, 368]
    const hop = (d: string, t: number, hue: Hue = 'teal') => link(d, t, t + 0.7, hue) + pulse(d, t, t + 0.9, hue, 5)
    return `
    ${bg('teal', 215, 260)}
    ${R(`${shade(112, top + 40, 66)}${slab(112, top + 16, 84, 84, 10, 'teal')}${F(`${cube(88, top - 8, 24, 'blue')}${cube(128, top - 4, 24, 'petrol')}`, 3, 5.5)}`, { t: 0.2, from: [0, -40], md: 1 })}
    ${hop(line([166, top + 4], [264, top + 4]), 2.2)}
    ${R(`${shade(320, top + 44, 50)}${pane(320, top, 72, 88, 'white')}${rows(320, top, 72, 88, 4, 'white')}${lit(320, top, 72, 88, 1, 4, 'teal')}`, { t: 2.7, from: [0, -30], md: 0.9 })}
    ${hop(line([374, top + 4], [470, top + 4]), 3.3, 'blue')}
    ${R(`${shade(526, top + 42, 60)}${pane(526, top + 14, 76, 76, 'teal')}${pane(526, top - 2, 76, 76, 'blue')}${pane(526, top - 18, 76, 76, 'white')}${rows(526, top - 18, 76, 76, 3, 'white')}`, { t: 3.7, from: [30, 0], md: 0.9 })}
    ${sweep(526, top - 18, 76, 76, 46, 4.1, 5.1)}
    ${hop(line([526, top + 86], [526, low - 42]), 5)}
    ${agents.map(([x, y, h], i) => R(F(`${orb(x, y, 12, h)}`, 4, 5 + i, i), { t: 5.6 + i * 0.2, from: [0, 14], md: 0.7 })).join('')}
    ${R(ring(512, low + 20, 64, 'blue'), { t: 6, from: [0, 0] })}
    ${hop(line([456, low + 4], [398, low + 4]), 6.4, 'green')}
    ${gates.map((x, i) => R(`${shade(x, low + 28, 24)}${cube(x, low + 10, 28, 'green')}`, { t: 6.8 + i * 0.2, from: [0, 14], md: 0.7, fade: 0.5 }) + R(tick(x, low - 18, 1), { t: 7.2 + i * 0.2, from: [0, 8], md: 0.6, fade: 0.4 })).join('')}
    ${hop(line([242, low + 4], [168, low + 4]), 7.5, 'green')}
    ${R(`${shade(112, low + 38, 46)}${ring(112, low + 26, 52, 'green')}${orb(112, low, 24, 'green')}${tick(112, low + 2, 1.8, 'white')}`, { t: 7.9, from: [0, 12], md: 0.7 })}
    ${R(lab(112, 214, 'Projekt'), { t: 0.8, from: [0, 0] })}
    ${R(lab(320, 214, 'Ticket'), { t: 3, from: [0, 0] })}
    ${R(lab(526, 214, 'Kontext'), { t: 4, from: [0, 0] })}
    ${R(lab(512, 378, 'Agent'), { t: 6, from: [0, 0] })}
    ${R(lab(320, 378, 'Quality Gates'), { t: 7.2, from: [0, 0] })}
    ${R(lab(112, 378, 'Abnahme'), { t: 8, from: [0, 0] })}`
  },
}

// OPOS Match – Zahlungen und offene Posten werden einander zugeordnet.
sce['opos-match'] = {
  label: 'Zahlungen und offene Rechnungen werden zugeordnet und bestätigt', hue: 'teal',
  content: () => {
    const inv: Array<[number, number, number]> = [[150, 112, 0.2], [150, 212, 0.5], [150, 312, 0.8]]
    const pay: Array<[number, number, number]> = [[490, 150, 1.1], [490, 272, 1.4]]
    return `
    ${bg('teal', 220, 220, 0.28)}
    ${inv.map(([x, y, t], i) => R(`${shade(x, y + 30, 48)}${slab(x, y, 84, 56, 8, i === 1 ? 'teal' : 'blue')}${rows(x, y - 6, 84, 56, 3, 'white')}`, { t, from: [-60, 0], md: 1.2 })).join('')}
    ${pay.map(([x, y, t]) => R(`${shade(x, y + 30, 48)}${slab(x, y, 84, 56, 8, 'green')}${rows(x, y - 6, 84, 56, 2, 'white')}`, { t, from: [60, 0], md: 1.2 })).join('')}
    ${sweep(320, 232, 40, 300, 150, 2.4, 3.6)}
    ${link(arc([196, 212], [444, 150], 36), 3.4, 4.6, 'teal')}${pulse(arc([196, 212], [444, 150], 36), 3.4, 4.8, 'teal', 6)}
    ${link(arc([196, 112], [444, 272], 20), 4.6, 5.8, 'green')}${pulse(arc([196, 112], [444, 272], 20), 4.6, 6.0, 'green', 6)}
    ${link(arc([196, 312], [444, 272], 40), 4.8, 6, 'green')}${pulse(arc([196, 312], [444, 272], 40), 4.8, 6.2, 'green', 6)}
    ${[[320, 170, 5.2], [320, 262, 6.4]].map(([x, y, t]) => R(`${orb(x, y, 12, 'green')}${tick(x, y + 1, 1, 'white')}`, { t, from: [0, 8], md: 0.7 })).join('')}
    ${R(lab(320, 388, 'Bestätigt · Standardausgleich bucht'), { t: 7.2, from: [0, 0] })}`
  },
}

// Stammdaten Import Framework – Daten laufen durch Validierung in eine konsistente Struktur.
sce['stammdaten-import-framework'] = {
  label: 'Unstrukturierte Daten durchlaufen die Validierung und werden zu einer Stammdatenstruktur', hue: 'teal',
  content: () => {
    const chaos: Array<[number, number, number, Hue, number]> = [[90, 120, 28, 'blue', 0.2], [64, 214, 22, 'teal', 0.5], [118, 290, 30, 'white', 0.8], [62, 346, 20, 'amber', 1.1], [150, 176, 20, 'green', 1.4]]
    const grid: number[][] = [[430, 126], [500, 126], [430, 186], [500, 186], [430, 246], [500, 246]]
    return `
    ${bg('teal', 220, 220)}
    ${chaos.map(([x, y, s, h, t], i) => R(F(`${shade(x, y + s * 0.8, s)}${i % 2 ? pane(x, y, s * 1.6, s * 1.2, h) : cube(x, y, s, h)}`, 4, 4 + i, i), { t, from: [0, -30] })).join('')}
    ${R(`${glow(320, 262, 70, 'teal', 0.5)}<path class="rg" stroke="${HEX.teal}" d="M262 330 V210 Q320 150 378 210 V330"/><path class="rg" stroke="${HEX.white}" opacity=".6" d="M274 330 V214 Q320 166 366 214 V330"/>`, { t: 1.4, from: [0, 0], fade: 1.2 })}
    ${R(`<rect class="bm" x="266" y="200" width="108" height="4" rx="2" fill="${HEX.teal}"><animate attributeName="y" values="326;206;326" dur="2.6s" repeatCount="indefinite"/></rect>`, { t: 2.2, from: [0, 0], out: 7.6 })}
    ${chaos.map(([x, y, , h], i) => pulse(i === 3 ? `M${x},${y} C220,${y} 260,262 322,262 L324,330` : `M${x},${y} C230,${y} 270,262 322,262 C370,262 ${grid[i][0] - 40},${grid[i][1]} ${grid[i][0]},${grid[i][1]}`, 2.6 + i * 0.5, 4.8 + i * 0.5, h, 5)).join('')}
    ${grid.map(([x, y], i) => R(`${shade(x, y + 24, 32)}${slab(x, y, 52, 40, 8, i % 3 === 2 ? 'green' : 'teal')}`, { t: 4.6 + i * 0.45, from: [-30, 0], md: 0.9 })).join('')}
    ${R(`${orb(465, 330, 11, 'green')}${tick(465, 331, 1, 'white')}`, { t: 7.4, from: [0, 8] })}
    ${R(lab(465, 376, 'Konsistente Stammdaten'), { t: 7.6, from: [0, 0] })}
    ${R(lab(320, 372, 'Probelauf'), { t: 2.6, from: [0, 0], out: 7.4 })}`
  },
}

// Rolewerk – Geschäftsrollen werden zugewiesen und ergeben Rechte und Arbeitsplatz.
sce.rolewerk = {
  label: 'Geschäftsrollen werden einem Benutzer zugewiesen und ergeben Berechtigungen und einen Arbeitsplatz', hue: 'blue',
  content: () => {
    const roles: Array<[number, number, Hue, number]> = [[96, 124, 'blue', 0.3], [96, 214, 'teal', 0.7], [96, 304, 'green', 1.1]]
    const ux = 284
    const uy = 176
    const paths = roles.map(([x, y]) => arc([x + 34, y - 4], [ux - 40, uy + 6], 26))
    return `
    ${bg('blue', 215, 230, 0.28)}
    ${roles.map(([x, y, h, t]) => R(F(`${shade(x, y + 32, 40)}${cube(x, y, 42, h)}`, 3, 6, t), { t, from: [-50, 0], md: 1.2 })).join('')}
    ${R(`${glow(ux, uy, 76, 'blue', 0.5)}<path class="rg" stroke="${HEX.blue}" d="M${ux} ${uy - 62} L${ux + 50} ${uy - 42} V${uy + 6} Q${ux + 46} ${uy + 42} ${ux} ${uy + 64} Q${ux - 46} ${uy + 42} ${ux - 50} ${uy + 6} V${uy - 42} Z"/><path class="rg" stroke="${HEX.white}" opacity=".7" d="M${ux} ${uy - 20} V${uy + 22} M${ux - 26} ${uy + 22} V${uy + 6} H${ux + 26} V${uy + 22}"/>${orb(ux, uy - 24, 13, 'blue')}${[-26, 0, 26].map((dx, i) => cube(ux + dx, uy + 28, 14, roles[i][2])).join('')}`, { t: 1.6, from: [0, 16], md: 1.1 })}
    ${paths.map((d, i) => link(d, 3 + i * 0.35, 4.2 + i * 0.35, roles[i][2]) + pulse(d, 3 + i * 0.35, 4.6 + i * 0.35, roles[i][2], 6)).join('')}
    ${[0, 1, 2].map((i) => R(`${shade(ux, 340, 40)}${slab(ux, 322 - i * 22, 76, 44, 6, roles[i][2])}`, { t: 6 + i * 0.3, from: [0, -46], md: 0.8 })).join('')}
    ${link(line([ux, uy + 70], [ux, 262]), 5.6, 6.4, 'blue')}${pulse(line([ux, uy + 70], [ux, 262]), 5.6, 6.6, 'blue', 5)}
    ${R(`${shade(500, 334, 84)}<rect x="420" y="72" width="164" height="244" rx="16" class="e" fill="url(#gt-blue)" opacity=".55"/>`, { t: 6.4, from: [40, 0], md: 1.1 })}
    ${roles.map(([, , h], i) => {
      const y = 92 + i * 74
      const bars = [18, 30, 24, 40].map((v, k) => `<rect x="${494 + k * 18}" y="${y + 50 - v}" width="10" height="${v}" rx="3" fill="url(#gt-${h})"/>`).join('')
      return R(`<rect x="434" y="${y}" width="136" height="60" rx="10" class="e" fill="url(#gl-${h})"/>${orb(452, y + 18, 6, h)}<rect x="446" y="${y + 34}" width="34" height="5" rx="2.5" fill="url(#gt-white)"/><rect x="446" y="${y + 44}" width="24" height="5" rx="2.5" fill="url(#gt-white)"/>${bars}`, { t: 7.1 + i * 0.35, from: [0, 14], md: 0.7 })
    }).join('')}
    ${link(arc([ux + 46, 312], [418, 232], -20), 6.8, 7.6, 'green')}${pulse(arc([ux + 46, 312], [418, 232], -20), 6.8, 7.8, 'green', 6)}
    ${R(`${orb(584, 72, 12, 'green')}${tick(584, 73, 1, 'white')}`, { t: 8, from: [0, 8], md: 0.7 })}
    ${R(lab(96, 376, 'Rollen'), { t: 1.4, from: [0, 0] })}${R(lab(ux, 376, 'Native Rechte'), { t: 6.4, from: [0, 0] })}${R(lab(502, 376, 'Arbeitsplatz'), { t: 7.6, from: [0, 0] })}`
  },
}

// Prozesswerk – ein Geschäftsprozess wird Schritt für Schritt abgespielt, Wissen folgt dem Schritt.
sce.prozesswerk = {
  label: 'Ein Geschäftsprozess wird als Diagramm Schritt für Schritt abgespielt, der Wissensbereich zeigt Hintergrund zum gewählten Schritt', hue: 'teal',
  content: () => {
    const n: Array<[number, number, Hue, number]> = [[72, 216, 'blue', 0.3], [160, 216, 'teal', 0.7], [248, 216, 'teal', 1.1], [336, 132, 'green', 1.5], [336, 300, 'green', 1.8], [424, 216, 'blue', 2.2]]
    const e: Array<[number, number]> = [[0, 1], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5]]
    const path = (a: number, b: number) => (n[a][1] === n[b][1] ? line([n[a][0] + 20, n[a][1]], [n[b][0] - 20, n[b][1]]) : arc([n[a][0] + 18, n[a][1] + (n[b][1] > n[a][1] ? 10 : -10)], [n[b][0] - 18, n[b][1] + (n[b][1] > n[a][1] ? -10 : 10)], n[b][1] > n[a][1] ? -26 : 26))
    return `
    ${bg('teal', 220, 240, 0.28)}
    ${n.map(([x, y, h, t], i) => R(F(`${shade(x, y + 28, 36)}${i === 3 || i === 4 ? slab(x, y, 36, 36, 10, h) : cube(x, y, 34, h)}`, 3, 5.5 + (i % 3), i), { t, from: [-40, 0], md: 1 })).join('')}
    ${n.map(([x, y], i) => R(`<text class="sl-t" x="${x}" y="${y - 46}" text-anchor="middle">${i + 1}</text>`, { t: n[i][3] + 0.6, from: [0, 0], fade: 0.5 })).join('')}
    ${e.map(([a, b], i) => link(path(a, b), 3.2 + i * 0.2, 4 + i * 0.2, 'teal')).join('')}
    ${R(`${ring(248, 224, 34, 'amber')}`, { t: 5.1, from: [0, 0], fade: 0.6 })}
    ${[[0, 1], [1, 2], [2, 3], [3, 5]].map(([a, b], i) => pulse(path(a, b), 4.2 + i * 0.35, 5 + i * 0.35, i % 2 ? 'teal' : 'blue', 5)).join('')}
    ${R(`${shade(528, 300, 70)}${pane(528, 190, 92, 112, 'white')}${rows(528, 190, 92, 112, 5, 'white')}${lit(528, 190, 92, 112, 1, 5, 'teal')}`, { t: 5.6, from: [40, 0], md: 1.1 })}
    ${link(arc([270, 196], [486, 176], 60), 5.4, 6.6, 'amber')}
    ${pulse(arc([270, 196], [486, 176], 60), 5.4, 6.7, 'amber', 5)}
    ${R(`${orb(584, 124, 12, 'green')}${tick(584, 125, 1, 'white')}`, { t: 7.2, from: [0, 8] })}
    ${R(lab(248, 376, 'Prozess abspielen'), { t: 3, from: [0, 0] })}${R(lab(528, 376, 'Wissen zum Schritt'), { t: 7.4, from: [0, 0] })}`
  },
}

// Startwerk – Projektumfang wird geprüft, Befunde werden behoben, der Mandant ist startklar.
sce.startwerk = {
  label: 'Ein Prüflauf findet Blocker im Mandanten, nach der Korrektur ist er startklar', hue: 'green',
  content: () => {
    const scope: Array<[number, number, Hue, number]> = [[84, 130, 'blue', 0.3], [84, 214, 'teal', 0.6], [84, 298, 'blue', 0.9]]
    const cx = 300
    const cy = 226
    const cell = (i: number): [number, number] => {
      const gx = ((i % 3) - 1) * 52
      const gy = (Math.floor(i / 3) - 1) * 52
      return [cx + (gx - gy) * K, cy + (gx + gy) / 2]
    }
    const tiles = Array.from({ length: 9 }, (_, i) => cell(i))
    const blockers = [2, 4]
    const bars: Array<[number, number, number, number]> = [[470, 270, 40, 7.4], [510, 290, 70, 7.7], [550, 310, 100, 8]]
    return `
    ${bg('green', 220, 230, 0.26)}
    ${scope.map(([x, y, h, t]) => R(`${shade(x, y + 24, 36)}${slab(x, y, 50, 50, 10, h)}${tick(x, y + 1, 0.9, 'white')}`, { t, from: [-50, 0], md: 1.1 })).join('')}
    ${scope.map(([x, y], i) => pulse(arc([x + 40, y], [cx - 100, cy], 18), 1.8 + i * 0.25, 2.9 + i * 0.25, 'blue', 5)).join('')}
    ${R(`${shade(cx, cy + 70, 140)}${slab(cx, cy + 6, 176, 176, 10, 'white')}`, { t: 1.2, from: [0, 20], md: 1 })}
    ${tiles.map(([x, y], i) => R(pane(x, y, 40, 40, 'teal'), { t: 1.6 + i * 0.08, from: [0, -30], md: 0.8 })).join('')}
    ${sweep(cx, cy, 176, 176, 56, 3, 5.2, 'teal')}
    ${tiles.map(([x, y], i) => blockers.includes(i) ? '' : R(tick(x, y - 2, 0.9, 'green'), { t: 3.4 + i * 0.18, from: [0, 0], fade: 0.4 })).join('')}
    ${blockers.map((b, i) => R(`${glow(tiles[b][0], tiles[b][1], 34, 'amber', 0.7)}${slab(tiles[b][0], tiles[b][1] - 8, 40, 40, 8, 'amber')}<text class="sl-t" style="fill:#fff;font-size:20px;font-weight:800" x="${n2(tiles[b][0])}" y="${n2(tiles[b][1] - 2)}" text-anchor="middle">!</text>`, { t: 4.6 + i * 0.3, from: [0, 10], md: 0.6, out: 6.6 + i * 0.4, fade: 0.5 })).join('')}
    ${blockers.map((b, i) => R(`${slab(tiles[b][0], tiles[b][1] - 4, 40, 40, 4, 'green')}${tick(tiles[b][0], tiles[b][1] - 5, 0.9, 'white')}`, { t: 6.9 + i * 0.4, from: [0, -24], md: 0.6, fade: 0.5 })).join('')}
    ${bars.map(([x, y, h, t], i) => R(`${shade(x, y + 14, 28)}${slab(x, y - h + 10, 28, 28, h, i === 2 ? 'green' : 'teal')}`, { t, from: [0, 30], md: 0.7 })).join('')}
    ${link(arc([cx + 104, cy - 6], [476, 226], 30), 7, 7.8, 'green')}${pulse(arc([cx + 104, cy - 6], [476, 226], 30), 7, 8, 'green', 6)}
    ${R(`${glow(550, 160, 44, 'green', 0.7)}${orb(550, 160, 15, 'green')}${tick(550, 161, 1.2, 'white')}`, { t: 8, from: [0, 12], md: 0.7 })}
    ${R(lab(84, 376, 'Umfang'), { t: 1.2, from: [0, 0] })}${R(lab(cx, 376, 'Prüflauf'), { t: 3, from: [0, 0] })}${R(lab(512, 376, 'Startklar'), { t: 8, from: [0, 0] })}`
  },
}

// Wasserversorger – vom Messwert über den Tarif zur Abrechnung.
sce.wasserversorger = {
  label: 'Vom Messwert über die Tarifierung zur Abrechnung', hue: 'blue',
  content: () => `
    ${bg('blue')}
    ${R(F(`${shade(140, 318, 72)}${slab(140, 262, 110, 110, 14, 'blue')}<circle cx="140" cy="244" r="34" class="rg" stroke="${HEX.white}"/>${spin(`<path class="hd" d="M140 244 L140 216"/>`, 140, 244, 6)}${orb(140, 244, 4, 'teal')}`, 3, 6), { t: 0.3, from: [0, 20] })}
    ${R(`<path fill="url(#o-blue)" d="M140 70 C122 98 112 110 112 126 a28 28 0 0 0 56 0 C168 110 158 98 140 70Z"/><path d="M128 122 a14 14 0 0 0 10 14" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/>`, { t: 0.8, from: [0, -30], md: 1 })}
    ${link(arc([196, 240], [290, 252], 20), 2.4, 3.4, 'blue')}${pulse(arc([196, 240], [290, 252], 20), 2.4, 3.6, 'blue', 6)}
    ${[0, 1, 2].map((i) => R(`${shade(340, 308, 44)}${slab(330 + i * 18, 280 - i * 40, 90, 54, 12, i === 2 ? 'green' : 'teal')}`, { t: 3.2 + i * 0.5, from: [0, -40], md: 1 })).join('')}
    ${link(arc([400, 196], [496, 250], 24), 5.4, 6.4, 'teal')}${pulse(arc([400, 196], [496, 250], 24), 5.4, 6.6, 'green', 6)}
    ${R(`${shade(522, 338, 58)}${pane(522, 290, 84, 110, 'white')}${rows(522, 290, 84, 110, 4, 'white')}${orb(566, 236, 12, 'green')}${tick(566, 237, 1, 'white')}`, { t: 6, from: [30, 0], md: 1.1 })}
    ${R(lab(522, 382, 'Abrechnung'), { t: 7.2, from: [0, 0] })}`,
}

// CRM ↔ Business Central – zwei Systeme tauschen Daten gegenläufig aus.
sce['crm-business-central-automation'] = {
  label: 'Zwei Systeme tauschen Daten gegenläufig und synchron aus', hue: 'blue',
  content: () => `
    ${bg('blue', 215, 220, 0.28)}
    ${R(F(`${shade(130, 326, 80)}${slab(130, 252, 120, 120, 16, 'blue')}${rows(130, 244, 120, 120, 4, 'white')}`, 3, 6), { t: 0.3, from: [-50, 0], md: 1.3 })}
    ${R(F(`${shade(510, 326, 80)}${slab(510, 252, 120, 120, 16, 'teal')}${rows(510, 244, 120, 120, 4, 'white')}`, 3, 7, 2), { t: 0.7, from: [50, 0], md: 1.3 })}
    ${R(`${shade(320, 290, 50)}${spin(`<ellipse class="rg" cx="320" cy="215" rx="58" ry="29" stroke="${HEX.teal}"/><ellipse class="rg" cx="320" cy="215" rx="40" ry="20" stroke="${HEX.white}" opacity=".6"/>`, 320, 215, 18)}${orb(320, 215, 13, 'teal')}`, { t: 1.8, from: [0, 10] })}
    ${link(arc([186, 216], [300, 212], 46), 3, 4, 'blue')}${link(arc([454, 216], [340, 212], 46), 3.4, 4.4, 'teal')}
    ${link(arc([186, 264], [300, 230], -40), 3.8, 4.8, 'teal')}${link(arc([454, 264], [340, 230], -40), 4.2, 5.2, 'blue')}
    ${pulse(arc([186, 216], [300, 212], 46), 3, 4.4, 'blue', 6)}${pulse(arc([454, 216], [340, 212], 46), 3.4, 4.8, 'teal', 6)}
    ${pulse(arc([300, 230], [186, 264], -40), 5, 6.4, 'teal', 5)}${pulse(arc([340, 230], [454, 264], -40), 5.4, 6.8, 'blue', 5)}
    ${R(`${orb(320, 118, 12, 'green')}${tick(320, 119, 1, 'white')}`, { t: 6.6, from: [0, 8] })}
    ${R(lab(320, 372, 'Synchronisation'), { t: 7, from: [0, 0] })}`,
}

// Business-Central-Prozesse – Auftrag, Buchung und Versand als durchgehender Beleg.
sce['business-central-prozesse'] = {
  label: 'Ein Beleg durchläuft Auftrag, Buchung und Versand', hue: 'teal',
  content: () => `
    ${bg('teal', 220, 220, 0.28)}
    ${link(line([60, 330], [580, 330]), 0.3, 1.6, 'teal')}
    ${R(`${shade(140, 274, 52)}${pane(140, 226, 80, 100, 'white')}${rows(140, 226, 80, 100, 4, 'white')}`, { t: 0.8, from: [0, -40], md: 1.2 })}
    ${R(`${shade(320, 274, 52)}${slab(320, 222, 80, 100, 12, 'teal')}${rows(320, 214, 80, 100, 4, 'white')}`, { t: 3, from: [-60, 0], md: 1.3 })}
    ${R(`${shade(500, 274, 58)}${cube(500, 222, 80, 'green')}`, { t: 5.2, from: [-60, 0], md: 1.3 })}
    ${link(arc([190, 222], [268, 214], 18), 2.2, 3.2, 'teal')}${pulse(arc([190, 222], [268, 214], 18), 2.2, 3.6, 'teal', 6)}
    ${link(arc([374, 214], [450, 214], 18), 4.4, 5.4, 'green')}${pulse(arc([374, 214], [450, 214], 18), 4.4, 5.8, 'green', 6)}
    ${R(`${ring(320, 140, 40, 'teal')}${tick(320, 141, 1.2, 'teal')}`, { t: 4, from: [0, -10] })}
    ${R(`${orb(500, 140, 12, 'green')}${tick(500, 141, 1, 'white')}`, { t: 6.6, from: [0, 8] })}
    ${R(lab(140, 360, 'Auftrag'), { t: 1.6, from: [0, 0] })}${R(lab(320, 360, 'Buchung'), { t: 3.8, from: [0, 0] })}${R(lab(500, 360, 'Versand'), { t: 6, from: [0, 0] })}`,
}

// Zeiterfassung – Zeit wird erfasst und zu einer Auswertung.
sce['zeiterfassung-business-central'] = {
  label: 'Erfasste Arbeitszeit wird zu einer Auswertung', hue: 'green',
  content: () => {
    const ticks = Array.from({ length: 12 }, (_, i) => `<line class="rg" stroke="${HEX.white}" x1="${n2(170 + Math.sin((i * Math.PI) / 6) * 86)}" y1="${n2(236 - Math.cos((i * Math.PI) / 6) * 43)}" x2="${n2(170 + Math.sin((i * Math.PI) / 6) * 96)}" y2="${n2(236 - Math.cos((i * Math.PI) / 6) * 48)}"/>`).join('')
    const bars: Array<[number, number, number, number]> = [[400, 250, 48, 1.8], [450, 276, 86, 2.4], [500, 302, 64, 3.0], [550, 328, 112, 3.6]]
    return `
    ${bg('green', 215, 220, 0.26)}
    ${R(F(`${shade(170, 324, 92)}<ellipse cx="170" cy="236" rx="120" ry="60" class="e" fill="url(#gt-teal)"/><ellipse cx="170" cy="236" rx="100" ry="50" class="rg" stroke="${HEX.white}"/>${ticks}${spin(`<path class="hd" d="M170 236 L170 192"/>`, 170, 236, 8)}${spin(`<path class="hd" d="M170 236 L170 214"/>`, 170, 236, 48)}${orb(170, 236, 6, 'teal')}`, 3, 7), { t: 0.3, from: [0, 20] })}
    ${bars.map(([x, y, h, t], i) => R(`${shade(x, y + 14, 30)}${slab(x, y - h + 10, 30, 30, h, i === 3 ? 'green' : 'teal')}`, { t, from: [0, 30], md: 1.1 })).join('')}
    ${link(arc([236, 226], [396, 220], 40), 1.6, 2.8, 'teal')}${pulse(arc([236, 226], [396, 220], 40), 1.6, 3.2, 'teal', 6)}${pulse(arc([236, 226], [550, 190], 80), 4.6, 6.4, 'green', 6)}
    ${R(`${orb(550, 150, 12, 'green')}${tick(550, 151, 1, 'white')}`, { t: 6.8, from: [0, 8] })}
    ${R(lab(170, 362, 'Erfassen'), { t: 1.6, from: [0, 0] })}${R(lab(480, 372, 'Auswerten'), { t: 5, from: [0, 0] })}`
  },
}

// Datenmigration – mehrere Quellen werden über ein Mapping in ein Ziel überführt.
sce.datenmigration = {
  label: 'Mehrere Datenquellen werden über ein Mapping in eine Zielstruktur überführt', hue: 'blue',
  content: () => {
    const src: Array<[number, number, Hue, number]> = [[120, 116, 'blue', 0.3], [120, 214, 'teal', 0.7], [120, 312, 'white', 1.1]]
    return `
    ${bg('blue', 215, 220, 0.28)}
    ${src.map(([x, y, h, t]) => R(`${shade(x, y + 30, 46)}${slab(x, y, 76, 54, 8, h)}${rows(x, y - 6, 76, 54, 3, 'white')}`, { t, from: [-50, 0], md: 1.2 })).join('')}
    ${R(`${shade(320, 300, 52)}${cube(320, 232, 70, 'blue')}${orb(320, 210, 8, 'white')}`, { t: 1.8, from: [0, 18], md: 1.1 })}
    ${src.map(([x, y], i) => link(`M${x + 50},${y} C220,${y} 240,${214 + i * 8} 282,${214 + i * 8}`, 2.8 + i * 0.5, 4 + i * 0.5, 'blue')).join('')}
    ${src.map(([x, y], i) => pulse(`M${x + 50},${y} C220,${y} 240,${214 + i * 8} 282,${214 + i * 8}`, 2.8 + i * 0.5, 4.2 + i * 0.5, i === 1 ? 'teal' : 'blue', 5)).join('')}
    ${[0, 1, 2, 3].map((i) => R(`${shade(500, 130 + i * 62 + 26, 38)}${slab(500, 130 + i * 62, 120, 40, 8, i === 3 ? 'green' : 'teal')}`, { t: 5 + i * 0.5, from: [40, 0], md: 1 })).join('')}
    ${[0, 1, 2, 3].map((i) => pulse(`M362,224 C410,224 420,${130 + i * 62} 452,${130 + i * 62}`, 4.4 + i * 0.5, 5.6 + i * 0.5, 'teal', 5)).join('')}
    ${R(`${orb(596, 322, 11, 'green')}${tick(596, 323, 1, 'white')}`, { t: 7.4, from: [0, 8] })}
    ${R(lab(120, 384, 'Quellen'), { t: 1.2, from: [0, 0] })}${R(lab(320, 336, 'Mapping'), { t: 2.2, from: [0, 0] })}${R(lab(500, 384, 'Zielstruktur'), { t: 6.6, from: [0, 0] })}`
  },
}

// Commerce / CRM – mehrere Shops, Produkte und CRM an einer Plattform.
sce['commerce-crm-platform'] = {
  label: 'Mehrere Shops, Produkte und CRM auf einer gemeinsamen Plattform', hue: 'teal',
  content: () => {
    const sat: Array<[number, number, Hue, number]> = [[140, 116, 'teal', 1.0], [500, 116, 'blue', 1.4], [140, 312, 'green', 1.8], [500, 312, 'teal', 2.2]]
    const shape = (x: number, y: number, i: number, h: Hue) => i < 2
      ? `${slab(x, y, 86, 62, 18, h)}${slab(x, y - 30, 98, 20, 6, 'white')}`
      : i === 2 ? cube(x, y, 56, h) : `${slab(x, y, 70, 70, 10, h)}${orb(x, y - 24, 12, 'white')}`
    return `
    ${bg('teal', 215, 230)}
    ${R(`${shade(320, 316, 84)}${ring(320, 238, 120, 'teal')}${cube(320, 232, 64, 'teal')}${orb(320, 208, 8, 'white')}`, { t: 0.3, from: [0, 18] })}
    ${sat.map(([x, y, h, t], i) => R(F(`${shade(x, y + 34, 46)}${shape(x, y, i, h)}`, 4, 5 + i, i), { t, from: [i % 2 ? 60 : -60, i < 2 ? -30 : 30], md: 1.4 })).join('')}
    ${sat.map(([x, y], i) => link(arc([x, y], [320, 220], i < 2 ? 30 : -22), 3.2 + i * 0.3, 4.4 + i * 0.3, 'teal')).join('')}
    ${sat.map(([x, y], i) => pulse(arc(i % 2 ? [320, 220] : [x, y], i % 2 ? [x, y] : [320, 220], i < 2 ? 30 : -22), 4 + i * 0.6, 5.6 + i * 0.6, i % 2 ? 'blue' : 'green', 5)).join('')}
    ${R(lab(320, 392, 'Eine Plattform · mehrere Shops'), { t: 6.6, from: [0, 0] })}`
  },
}

// API & Testautomatisierung – eine Anfrage passiert mehrere Prüfstationen.
sce['api-testautomatisierung'] = {
  label: 'Eine Anfrage durchläuft mehrere automatisierte Prüfstationen', hue: 'green',
  content: () => {
    const gates = [220, 320, 420]
    return `
    ${bg('green', 215, 220, 0.26)}
    ${link(line([60, 300], [580, 300]), 0.3, 1.6, 'green')}
    ${R(orb(90, 244, 13, 'blue'), { t: 0.6, from: [-20, 0] })}
    ${gates.map((x, i) => R(`${glow(x, 224, 62, 'green', 0.35)}<path class="rg" stroke="${HEX.green}" d="M${x - 38} 290 V204 Q${x} 134 ${x + 38} 204 V290"/><path class="rg" stroke="${HEX.white}" opacity=".7" d="M${x - 28} 290 V208 Q${x} 154 ${x + 28} 208 V290"/>`, { t: 1.2 + i * 0.4, from: [0, 20], md: 1 })).join('')}
    ${pulse('M90,244 L560,244', 2.6, 7.2, 'blue', 7)}
    ${gates.map((x, i) => R(`${orb(x, 118 - (i % 2) * 6, 11, 'green')}${tick(x, 119 - (i % 2) * 6, 1, 'white')}`, { t: 3.4 + i * 1.5, from: [0, 10], md: 0.7 })).join('')}
    ${R(`${orb(560, 244, 13, 'green')}${tick(560, 245, 1.1, 'white')}`, { t: 7.3, from: [0, 0], md: 0.8 })}
    ${R(lab(320, 380, 'Request · Prüfung · Ergebnis'), { t: 7.4, from: [0, 0] })}`
  },
}

// ---- Hero & Expertise: eigene Kompositionen ------------------------------------------------------

/** Lichtbahnen vom Porträt zu den Produktlinsen (Koordinaten in Prozent). */
export function orbitLines(targets: Pt[]): string {
  const c: Pt = [50, 40]
  const hues: Hue[] = ['teal', 'blue', 'green']
  const body = targets.map((t, i) => {
    const d = arc(c, t, 7)
    const t0 = i * 1.6
    const back = arc(t, c, 7)
    const t1 = (i * 1.6 + 5.2) % 10.4
    return `<path class="lk" d="${d}" stroke="${HEX[hues[i % 3]]}"/>${pulse(d, t0, t0 + 1.5, hues[i % 3], 0.85)}${pulse(back, t1, t1 + 1.5, hues[(i + 1) % 3], 0.7)}`
  }).join('')
  return `<svg class="bfm orbit-lines" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><ellipse class="orbit-ring" cx="50" cy="47" rx="41" ry="31"/>${body}</svg>`
}

/** Geschichtetes Glasobjekt für die Kompetenzlandschaft (Ebene 0 = oben). */
export function skillStack(count: number): string {
  const hues: Hue[] = ['teal', 'green', 'blue', 'petrol', 'teal']
  let layers = ''
  for (let i = count - 1; i >= 0; i--) {
    const sy = 96 + i * 60
    layers += `<g class="layer" data-layer="${i}"><g class="layer-hit">${shade(230, sy + 52, 90)}${slab(230, sy, 150, 110, 12, hues[i % hues.length])}${rows(230, sy - 2, 150, 110, 3, 'white')}</g></g>`
  }
  const p = 'M230,20 L230,400'
  return `<svg class="stack-svg bfm" viewBox="0 0 460 420" role="img" aria-label="Fünf Kompetenzebenen als geschichtete Glasobjekte" focusable="false">${glow(230, 215, 200, 'teal', 0.3)}${layers}${pulse(p, 1, 4.5, 'teal', 6)}${pulse(p, 6, 9.5, 'green', 6)}</svg>`
}

// ---- API -------------------------------------------------------------------------------------------

export const flowMeta = (id: string): { label: string; hue: Hue } | undefined => {
  const s = sce[id]
  return s ? { label: s.label, hue: s.hue } : undefined
}
export const hasFlow = (id: string): boolean => id in sce
export const flowIds = (): string[] => Object.keys(sce)

/** Freistehende Szene (ohne Container). */
export function flowScene(id: string, extra = ''): string {
  const s = sce[id]
  if (!s) return ''
  return `<svg class="bfm ${extra}" viewBox="0 0 640 420" role="img" aria-label="${s.label}" data-flow="${id}" data-hue="${s.hue}" focusable="false">${s.content()}</svg>`
}

// ---- Laufzeit --------------------------------------------------------------------------------------

type Live = SVGSVGElement & { __live?: boolean }
const live = new Set<Live>()
let timer = 0

function syncSteps(): void {
  live.forEach((svg) => {
    const host = svg.closest<HTMLElement>('[data-flow-host]')
    if (!host) return
    const t = ((svg.getCurrentTime() % CY) + CY) % CY
    const step = t < 3 ? 0 : t < 6 ? 1 : t < 9 ? 2 : 3
    if (host.dataset.step !== String(step)) host.dataset.step = String(step)
  })
}

function setLive(svg: Live, on: boolean): void {
  if (on === Boolean(svg.__live)) return
  svg.__live = on
  if (on) { svg.unpauseAnimations(); live.add(svg) } else { svg.pauseAnimations(); live.delete(svg) }
  if (live.size && !timer) timer = window.setInterval(syncSteps, 250)
  if (!live.size && timer) { window.clearInterval(timer); timer = 0 }
}

/** Startet eine Szene von vorn (z. B. nach Produktwechsel). */
export function restartFlow(svg: SVGSVGElement | null, at = 0): void {
  if (!svg) return
  try { svg.setCurrentTime(at) } catch { /* noch nicht bereit */ }
}

let observer: IntersectionObserver | undefined

export function wireFlows(root: ParentNode): void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  observer?.disconnect()
  live.clear()
  const svgs = Array.from(root.querySelectorAll<Live>('svg.bfm'))
  if (reduced || !('IntersectionObserver' in window)) {
    svgs.forEach((s) => { s.pauseAnimations(); try { s.setCurrentTime(REST) } catch { /* ignore */ } })
    root.querySelectorAll<HTMLElement>('[data-flow-host]').forEach((h) => { h.dataset.step = 'all' })
    return
  }
  svgs.forEach((s) => { s.pauseAnimations(); s.__live = false })
  observer = new IntersectionObserver((entries) => entries.forEach((e) => setLive(e.target as Live, e.isIntersecting)), { rootMargin: '80px 0px', threshold: 0.05 })
  svgs.forEach((s) => observer!.observe(s))
}
