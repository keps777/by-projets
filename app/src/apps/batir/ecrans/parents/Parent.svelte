<script lang="ts">
  // Un parent d'un coup d'œil : les jours sans nouvelles en très grand, écrire, appeler, « on s'est parlé ».
  import { lienAppel } from '../../../perseverer/telephone.ts';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import { dits } from '../../depot.ts';
  import { moments } from '../../magasin.ts';
  import { joursSansNouvelles, nomParent, nouvelles, type Famille } from '../../parents.ts';
  import { basculerEchangeAvec, echangesAvec } from '../../parents-depot.ts';
  import type { Qui } from '../../modele.ts';

  let { famille, qui, onecrire, onnumero }: { famille: Famille; qui: Qui; onecrire: () => void; onnumero: () => void } = $props();
  const auj = $derived(aujourdhui());
  const etat = $derived(nouvelles(joursSansNouvelles(qui, { echanges: echangesAvec(qui), dits: dits.tous(), moments: moments() }, auj)));
  const marque = $derived(echangesAvec(qui).includes(auj));
  const appel = $derived(lienAppel(famille[qui].tel ?? ''));
</script>

<section class="epaisse parent" aria-label={nomParent(famille, qui)}>
  <p class="rubrique">{nomParent(famille, qui)}</p>
  <p class="chiffre" class:alerte={etat.alerte}>{etat.chiffre}</p>
  <p class="mot">{etat.mot}</p>
  <div class="actes">
    <button type="button" onclick={onecrire}>Écrire</button>
    {#if appel}<a href={appel}>Appeler</a>{:else}<button type="button" onclick={onnumero}>Appeler</button>{/if}
    <button type="button" class="parle" aria-pressed={marque} onclick={() => basculerEchangeAvec(qui)}>On s’est parlé{marque ? ' ✓' : ''}</button>
  </div>
</section>

<style>
  .parent { display: flex !important; flex-direction: column; min-width: 0; padding: 14px 14px 16px !important; margin: 0 !important; text-align: center !important; }
  p { margin: 0; }
  .rubrique { overflow-wrap: anywhere; }
  .chiffre { font-family: var(--serif); font-weight: 500; font-size: 80px; line-height: 1.05; font-variant-numeric: tabular-nums; }
  .chiffre.alerte { color: var(--rouge); }
  .mot { min-height: 2.6em; font-size: 14px; line-height: 1.3; color: var(--gris); }
  .actes { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; }
  .actes > * { min-height: 48px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; padding: 0 6px; border: 1px solid var(--r-bord); border-radius: 14px; background: var(--r-touche); color: var(--encre); font: 600 14px var(--sans); text-decoration: none; cursor: pointer; }
  .actes .parle { grid-column: 1 / -1; }
  .actes .parle[aria-pressed='true'] { background: var(--encre); border-color: var(--encre); color: var(--papier); }
</style>
