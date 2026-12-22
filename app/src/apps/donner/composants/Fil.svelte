<script lang="ts">
  // Le fil partagé avec une personne : ce qui est fait, le point rouge « ici », ce qui vient.
  import { dateCourte } from '../dates.ts';
  import { montantVu } from '../montant.ts';
  import { typeDe, type Geste } from '../modele.ts';
  import Picto from './Picto.svelte';

  let { passes, avenir, voir }: { passes: Geste[]; avenir: Geste[]; voir: boolean } = $props();
  const points = $derived([...passes, ...avenir]);
  const nom = (g: Geste) => (g.cents !== null ? montantVu(g.cents, voir) : typeDe(g.quoi).nom);
</script>

<ol aria-label="Le fil">
  {#each points as g, i (g.id)}
    <li class:fait={g.fait}>
      {#if i === passes.length && passes.length}<span class="ici" aria-hidden="true"></span>{/if}
      <a href={`/donner/geste/${g.id}`} aria-label={`${g.fait ? 'Fait' : 'Prévu'} : ${typeDe(g.quoi).nom}, ${dateCourte(g.jour)}`}>
        <span class="rond"><Picto nom={g.quoi} taille={21} trait={1.8} /></span>
        <span class="nom">{nom(g)}</span>
        <span class="jour">{dateCourte(g.jour)}</span>
      </a>
    </li>
  {/each}
</ol>

<style>
  ol { display: flex; list-style: none; margin: 4px 0 0; padding: 0; }
  li { position: relative; flex: 1 1 0; max-width: 84px; min-width: 0; text-align: center; }
  li + li::before { content: ''; position: absolute; top: 19px; right: calc(50% + 19px); width: calc(100% - 38px); border-top: 2px dashed var(--gris); }
  li.fait + li.fait::before { border-top: 2px solid var(--encre); }
  .ici { position: absolute; top: 14px; left: -6px; width: 12px; height: 12px; border-radius: 50%; background: var(--rouge); z-index: 1; box-shadow: 0 0 0 3px var(--papier); }
  a { display: flex; flex-direction: column; align-items: center; gap: 3px; color: var(--encre); text-decoration: none; }
  .rond { width: 38px; height: 38px; box-sizing: border-box; border-radius: 50%; border: 1.5px solid var(--gris); color: var(--gris); display: flex; align-items: center; justify-content: center; margin-bottom: 5px; }
  .fait .rond { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .nom { font-size: 13px; font-weight: 600; white-space: nowrap; }
  .jour { font-size: 12px; color: var(--gris); }
</style>
