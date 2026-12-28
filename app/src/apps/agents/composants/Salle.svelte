<script lang="ts">
  // La salle de veille (spec §44) : les agents autour d'une antenne qui émet ; toucher un agent ouvre sa zone.
  import { routeur } from '../../../routeur.svelte.ts';
  import type { Place } from '../vue.ts';
  import Medaille from './Medaille.svelte';

  let { places }: { places: Place[] } = $props();

  const cx = 196, cy = 168, rx = 150, ry = 78;
  const posees = $derived(places.map((p, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / places.length;
    return { ...p, x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
  }).sort((a, b) => a.y - b.y));
  const ouvrir = (id: string) => routeur.aller(`/agents/a/${id}`);
  const touche = (e: KeyboardEvent, id: string) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir(id); } };
  const resume = $derived(places.map((p) => `${p.agent.nom} : ${p.etat}`).join('. '));
</script>

<svg class="scene salle" viewBox="0 40 392 290" role="group" aria-label="La salle de veille. {resume}">
  <ellipse cx={cx} cy={cy + 34} rx="188" ry="102" fill="var(--ombre)" />
  <ellipse cx={cx} cy={cy + 24} rx="188" ry="102" fill="var(--sol)" stroke="var(--arete)" />
  <ellipse cx={cx} cy={cy + 24} rx={rx} ry={ry} fill="none" stroke="var(--arete)" stroke-dasharray="3 6" />
  <g aria-hidden="true">
    <ellipse class="onde" cx={cx} cy={cy - 6} rx="34" ry="17" fill="none" stroke="var(--moyen-1)" stroke-width="2" />
    <ellipse class="onde o2" cx={cx} cy={cy - 6} rx="34" ry="17" fill="none" stroke="var(--moyen-1)" stroke-width="2" />
    <path d={`M${cx - 22} ${cy + 34}L${cx - 8} ${cy - 2}H${cx + 8}L${cx + 22} ${cy + 34}Z`} fill="var(--moyen-2)" stroke="var(--arete)" stroke-linejoin="round" />
    <path d={`M${cx} ${cy - 2}L${cx + 22} ${cy + 34}H${cx + 8}Z`} fill="var(--moyen-3)" />
    <ellipse cx={cx} cy={cy + 34} rx="24" ry="8" fill="var(--moyen-3)" stroke="var(--arete)" />
    <circle cx={cx} cy={cy - 10} r="12" fill="var(--rouge-1)" stroke="var(--arete)" />
    <circle cx={cx - 4} cy={cy - 14} r="3.5" fill="var(--sur-rouge)" opacity="0.55" />
  </g>
  {#each posees as p (p.agent.id)}
    <g class="agent" role="button" tabindex="0" aria-label="{p.agent.nom}, {p.agent.theme} : {p.etat}" onclick={() => ouvrir(p.agent.id)} onkeydown={(e) => touche(e, p.agent.id)}>
      <Medaille id={p.agent.id} x={p.x} y={p.y} r={p.y > cy ? 24 : 21} ton={p.ton} neuf={p.neuf} />
      <text x={p.x} y={p.y + (p.y > cy ? 44 : 40)} text-anchor="middle" font-size="12" font-weight="600" fill="var(--encre)">{p.agent.nom}</text>
    </g>
  {/each}
</svg>

<style>
  .salle text { font-family: var(--sans); }
  .agent { cursor: pointer; }
  .agent:focus { outline: none; }
  .agent:focus-visible { outline: 2px solid var(--encre); outline-offset: 2px; }
  .onde { transform-box: fill-box; transform-origin: center; animation: emet 3.6s ease-out infinite; }
  .o2 { animation-delay: -1.8s; }
  @keyframes emet { 0% { transform: scale(0.6); opacity: 0.9; } 100% { transform: scale(3.2); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .onde { animation: none; opacity: 0.4; } }
</style>
