<script lang="ts">
  // Le chemin qui serpente : une étape par arrêt, l'étape en cours en rouge. Un appui la coche ou la décoche.
  import type { Etape } from '../modele.ts';
  import Picto from './Picto.svelte';

  let { etapes, basculer }: { etapes: Etape[]; basculer: (id: string) => void } = $props();
  const XS = [70, 262, 104, 284, 164];
  const H = 78;
  const points = $derived(etapes.map((_, i) => ({ x: XS[i % XS.length], y: 34 + i * H })));
  const hauteur = $derived(68 + Math.max(0, etapes.length - 1) * H);
  const trace = (n: number) => points.slice(0, n).map((p, i) => (i === 0 ? `M${p.x} ${p.y}` : `C${points[i - 1].x} ${points[i - 1].y + 49} ${p.x} ${p.y - 49} ${p.x} ${p.y}`)).join('');
  const courante = $derived(etapes.findIndex((e) => !e.fait));
</script>

<div class="chemin" style:height="{hauteur}px">
  <svg viewBox="0 0 392 {hauteur}" preserveAspectRatio="none" aria-hidden="true">
    <path d={trace(points.length)} class="route" />
    <path d={trace(points.length)} class="pointilles" />
    <path d={trace(courante < 0 ? points.length : courante + 1)} class="fait" />
  </svg>
  {#each etapes as e, i (e.id)}
    {@const gauche = points[i].x <= 170}
    <button type="button" class="arret" class:fait={e.fait} class:ici={i === courante} class:droite={!gauche}
      style:top="{points[i].y}px" style:left={gauche ? `calc(${(points[i].x / 392) * 100}% - 22px)` : null} style:right={gauche ? null : `calc(${100 - (points[i].x / 392) * 100}% - 22px)`}
      aria-pressed={e.fait} onclick={() => basculer(e.id)}>
      <span class="rond">{#if e.fait}<Picto nom="coche" taille={20} trait={2.6} />{/if}</span>
      <span class="titre">{e.titre}</span>
    </button>
  {/each}
</div>

<style>
  .chemin { position: relative; }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  path { fill: none; stroke-linecap: round; vector-effect: non-scaling-stroke; }
  .route { stroke: var(--cadre); stroke-width: 22; }
  .pointilles { stroke: var(--gris); stroke-width: 1.6; stroke-dasharray: 3 8; }
  path.fait { stroke: var(--encre); stroke-width: 3; }
  .arret { position: absolute; transform: translateY(-50%); display: flex; align-items: center; gap: 12px; max-width: 62%; min-height: 44px; padding: 0; border: 0; background: none; color: var(--gris); text-align: left; }
  .arret.droite { flex-direction: row-reverse; text-align: right; }
  .arret.fait, .arret.ici { color: var(--encre); }
  .rond { width: 44px; height: 44px; flex: none; box-sizing: border-box; border-radius: 50%; border: 1.6px solid var(--gris); background: var(--papier); display: flex; align-items: center; justify-content: center; }
  .arret.fait .rond { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .arret.ici .rond { background: var(--rouge); border: 7px solid var(--papier); box-shadow: 0 0 0 1.4px var(--encre); }
  .titre { font-family: var(--serif); font-size: 21px; font-weight: 500; line-height: 1.1; overflow-wrap: anywhere; }
</style>
