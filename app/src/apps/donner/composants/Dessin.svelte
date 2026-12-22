<script lang="ts">
  // Le dessin d'une carte de projet : la table, les objets à réunir, ou les étapes.
  import type { Projet } from '../modele.ts';
  import Picto from './Picto.svelte';

  let { p }: { p: Projet } = $props();
  const c = $derived(p.compteur);
  const MAX = 12;
  const n = $derived(Math.min(c?.total ?? 0, MAX));
  // Les places autour de la table : le haut, puis le bas, puis les deux bouts.
  const sieges = $derived.by(() => {
    const bouts = n >= 7 ? 2 : 0, haut = Math.ceil((n - bouts) / 2), bas = n - bouts - haut;
    const rang = (k: number, y: number) => Array.from({ length: k }, (_, i) => [56 + ((i + 0.5) * 240) / k, y]);
    return [...rang(haut, 24), ...(bouts ? [[332, 88]] : []), ...rang(bas, 152).reverse(), ...(bouts ? [[20, 88]] : [])];
  });
  const vus = $derived(c && c.total > MAX ? Math.round((c.fait / c.total) * MAX) : (c?.fait ?? 0));
</script>

{#if c?.forme === 'table'}
  <svg viewBox="0 0 352 176" role="img" aria-label={`Table : ${c.fait} sur ${c.total}`}>
    <rect x="46" y="50" width="260" height="76" rx="38" class="table" />
    {#each sieges as [x, y], i (i)}<circle cx={x} cy={y} r="17" class:pris={i < vus} class="siege" />{/each}
    <path d="M132 97V83M176 97V83M220 97V83" class="bougie" />
    <path d="M132 68q6 7 0 11q-6-4 0-11zM176 68q6 7 0 11q-6-4 0-11zM220 68q6 7 0 11q-6-4 0-11z" class="flamme" />
  </svg>
{:else if c}
  <div class="objets" role="img" aria-label={`${c.libelle} : ${c.fait} sur ${c.total}`}>
    {#each Array.from({ length: n }) as _, i (i)}<span class:pris={i < vus}><Picto nom="cadeau" taille={18} /></span>{/each}
  </div>
{:else if p.etapes.length}
  <div class="etapes" aria-hidden="true">
    {#each p.etapes.slice(0, 6) as e (e.id)}<span class:pris={e.fait}>{#if e.fait}<Picto nom="coche" taille={15} trait={2.4} />{/if}</span>{/each}
  </div>
{/if}

<style>
  svg { display: block; width: 100%; }
  .table { fill: var(--cadre); stroke: var(--gris); stroke-width: 1.2; }
  .siege { fill: var(--papier); stroke: var(--gris); stroke-width: 1.4; stroke-dasharray: 3 4; }
  .siege.pris { fill: var(--encre); stroke: var(--encre); stroke-dasharray: none; }
  .bougie { stroke: var(--encre); stroke-width: 3; stroke-linecap: round; }
  .flamme { fill: var(--encre); }
  .objets { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; }
  .objets span { height: 34px; border-radius: 8px; border: 1px dashed var(--gris); color: var(--gris); display: flex; align-items: center; justify-content: center; }
  .objets span.pris { background: var(--encre); border: 1px solid var(--encre); color: var(--papier); }
  .etapes { display: flex; align-items: center; }
  .etapes span { width: 28px; height: 28px; flex: none; box-sizing: border-box; border-radius: 50%; border: 1.4px solid var(--gris); display: flex; align-items: center; justify-content: center; }
  .etapes span.pris { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .etapes span + span { margin-left: auto; }
</style>
