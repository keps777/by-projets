<script lang="ts">
  import Verset from '../../composants/Verset.svelte';
  import { NOMS_DE_DIEU } from '../../contenu.ts';
  import { point } from '../../dessins.ts';

  let { part }: { part: number } = $props();
  let choisi = $state(0);
  const C = 170, TOUR = 2 * Math.PI * 108;
  const rayons = Array.from({ length: 72 }, (_, k) => ({ de: point(C, 122, k * 5 - 90), a: point(C, k % 6 === 0 ? 168 : k % 3 === 0 ? 154 : 140, k * 5 - 90), fort: k % 6 === 0, moyen: k % 3 === 0 }));
  const bout = $derived(point(C, 108, 360 * part - 90));
  const n = $derived(NOMS_DE_DIEU[choisi]);
</script>

<div class="soleil">
  <svg viewBox="0 0 340 340" role="img" aria-label="Son nom au centre">
    {#each rayons as r, i (i)}<path d="M{r.de[0].toFixed(1)} {r.de[1].toFixed(1)}L{r.a[0].toFixed(1)} {r.a[1].toFixed(1)}" stroke={r.fort ? 'var(--encre)' : r.moyen ? 'var(--gris)' : 'var(--moyen)'} stroke-width={r.fort ? 2 : 1.3} />{/each}
    <circle cx={C} cy={C} r="108" fill="none" stroke="var(--trait)" stroke-width="3" />
    <circle cx={C} cy={C} r="108" fill="none" stroke="var(--encre)" stroke-width="3" stroke-dasharray="{(TOUR * part).toFixed(1)} 999" transform="rotate(-90 {C} {C})" />
    <circle cx={bout[0].toFixed(1)} cy={bout[1].toFixed(1)} r="8" fill="var(--rouge)" />
  </svg>
  <p>{n.nom}</p>
</div>
<div class="verset"><Verset verset={n.verset} /></div>
<div class="noms" role="group" aria-label="Son nom">
  {#each NOMS_DE_DIEU as x, i (x.nom)}<button type="button" class="puce serif" aria-pressed={i === choisi} onclick={() => (choisi = i)}>{x.nom}</button>{/each}
</div>

<style>
  .soleil { position: relative; width: 100%; max-width: 340px; margin: 10px auto 0; flex: none; }
  svg { display: block; width: 100%; }
  p { position: absolute; inset: 0; margin: 0; display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-size: 60px; line-height: 1; letter-spacing: -0.02em; }
  .verset { min-height: 112px; margin-top: 16px; }
  .noms { display: flex; flex-wrap: wrap; gap: 7px; justify-content: center; margin-top: 8px; }
  .noms .puce { min-height: 40px; font-size: 16px; }
</style>
