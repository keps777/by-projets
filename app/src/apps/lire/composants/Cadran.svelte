<script lang="ts">
  // Le cadran de la séance : le temps lu au centre, soixante graduations autour.
  import { chronoTexte } from '../logique.ts';
  import { tirets } from '../formes.ts';
  let { secondes, page, but, pause }: { secondes: number; page: number; but: number; pause: boolean } = $props();
  const texte = $derived(chronoTexte(secondes));
</script>

<div class="cadran">
  <svg viewBox="0 0 360 360" aria-hidden="true">
    {#each tirets(secondes, but) as t, i (i)}<path class={t.etat} d="M{t.x1} {t.y1}L{t.x2} {t.y2}" />{/each}
    <circle class="fond" cx="180" cy="180" r="134" />
    <circle class="rond" cx="180" cy="180" r="124" />
    <text class="petit" x="180" y="110">PAGE {page}</text>
    <text class="sous" x="180" y="234">{pause ? 'en pause' : but ? `sur ${but} minutes` : 'de lecture'}</text>
  </svg>
  <p class="temps" class:long={texte.length > 5} class:pause role="timer" aria-label="Temps de lecture">{texte}</p>
</div>

<style>
  .cadran { position: relative; width: min(360px, 40dvh, 100%); margin: 0 auto; container-type: inline-size; }
  svg { display: block; width: 100%; }
  path { stroke: var(--trait); stroke-width: 3; stroke-linecap: round; }
  path.fait { stroke: var(--encre); }
  path.ici { stroke: var(--rouge); stroke-width: 5; }
  .fond { fill: var(--carte-papier); stroke: var(--trait); }
  .rond { fill: none; stroke: var(--cadre); stroke-width: 2; }
  text { text-anchor: middle; fill: var(--gris); }
  .petit { font-size: 12px; font-weight: 600; letter-spacing: 2px; }
  .sous { font-size: 14px; }
  .temps { position: absolute; inset: 0; margin: 0; display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-size: 22.5cqw; font-variant-numeric: tabular-nums; }
  .temps.long { font-size: 17cqw; }
  .temps.pause { color: var(--gris); }
</style>
