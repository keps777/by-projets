<script lang="ts">
  // Les cinq pas en ligne : fait (plein, coche), courant (anneau épais), à venir.
  import Dessin from './Dessin.svelte';
  import { PAS, pasCourant, pasFaits } from '../logique.ts';
  import type { Action } from '../modele.ts';
  let { a = null }: { a?: Action | null } = $props();
  const faits = $derived(a ? pasFaits(a) : []);
  const ici = $derived(a ? pasCourant(a) : -1);
</script>

<ol class:vide={!a}>
  {#each PAS as nom, i (nom)}
    <li class:fait={faits[i]} class:ici={i === ici} aria-current={i === ici ? 'step' : undefined}>
      <span class="point">{#if faits[i]}<Dessin nom="coche" taille={15} trait={2.8} />{/if}</span>
      <span class="nom">{nom}<span class="cache">{faits[i] ? ', fait' : ''}</span></span>
    </li>
  {/each}
</ol>

<style>
  ol { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); list-style: none; margin: 0; padding: 0; }
  li { position: relative; display: flex; flex-direction: column; align-items: center; gap: 7px; font-size: 12px; font-weight: 500; color: var(--gris); }
  li + li::before { content: ''; position: absolute; top: 12px; right: calc(50% + 13px); width: calc(100% - 26px); height: 2px; background: var(--trait); }
  .point { box-sizing: border-box; width: 26px; height: 26px; border-radius: 13px; border: 2px solid var(--gris); display: flex; align-items: center; justify-content: center; }
  .fait .point { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .ici .point:empty { border: 7px solid var(--encre); }
  .fait, .ici { color: var(--encre); }
  .ici { font-weight: 700; }
  .cache { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
