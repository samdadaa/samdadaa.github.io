// Adapted from floday-website/src/components/marketing/DayraLiveStage.tsx.
export function dayraStage(compact = false): string {
  return `<div class="dayra-live-stage" aria-hidden="true">
    ${['one', 'two', 'three'].map((n) => `<span class="dayra-live-aura dayra-live-aura-${n}"></span><span class="dayra-live-orbit dayra-live-orbit-${n}"></span>`).join('')}
    ${['one', 'two', 'three', 'four'].map((n) => `<div class="dayra-live-mark dayra-live-mark-${n}"><i></i></div>`).join('')}
    <div class="dayra-live-core">
      <div class="dayra-live-ring ring-outer"></div>
      <div class="dayra-live-ring ring-middle"></div>
      <div class="dayra-live-ring ring-inner"></div>
      <div class="dayra-live-center"><span></span></div>
    </div>
    ${compact ? '' : `<div class="dayra-live-chip chip-one"><strong>Kontext</strong><small>versteht Zusammenhänge</small></div>
    <div class="dayra-live-chip chip-two"><strong>Signale</strong><small>macht Relevantes sichtbar</small></div>
    <div class="dayra-live-chip chip-three"><strong>Nächste Schritte</strong><small>bereitet Optionen vor</small></div>`}
  </div>`
}
