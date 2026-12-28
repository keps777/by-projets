<script lang="ts">
  // Les tuiles d'un thème : une touche ouvre ; en mode « Modifier », une touche corrige.
  import Icone from '../../ui/Icone.svelte';
  import { nomRaccourci, nouvelOnglet } from './adresses.ts';
  import { initiales, type Lien } from './logique.ts';

  let { liens, edition, onchoisir, onajouter }: { liens: Lien[]; edition: boolean; onchoisir: (l: Lien) => void; onajouter: () => void } = $props();
</script>

{#snippet face(l: Lien)}
  <span class="pion" aria-hidden="true">{initiales(l.nom)}</span>
  <span class="nom">{l.nom}</span>
  {#if l.masque}<small>masqué</small>{:else if nomRaccourci(l.url)}<small>raccourci</small>{/if}
{/snippet}

<div class="grille">
  {#each liens as l (l.id)}
    {#if edition}
      <button type="button" class="tuile modifier" class:masque={l.masque} aria-label="Corriger {l.nom}" onclick={() => onchoisir(l)}>{@render face(l)}</button>
    {:else}
      <a class="tuile" href={l.url} target={nouvelOnglet(l.url) ? '_blank' : undefined} rel="noopener noreferrer">{@render face(l)}</a>
    {/if}
  {/each}
  {#if edition}
    <button type="button" class="tuile modifier" onclick={onajouter}><span class="pion" aria-hidden="true"><Icone nom="plus" taille={18} trait={2.2} /></span><span class="nom">Ajouter</span></button>
  {/if}
</div>

<style>
  .grille { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .tuile { min-width: 0; min-height: 90px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 9px 3px; border: 1px solid var(--ligne); border-radius: 16px; background: var(--surface); color: var(--texte); font: inherit; text-align: center; }
  .pion { flex: none; width: 38px; height: 38px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; background: var(--surface-2); font: 700 15px var(--police-titre); }
  .nom { max-width: 100%; font-size: 12px; line-height: 1.2; font-weight: 500; overflow-wrap: anywhere; }
  small { margin-top: -4px; font-size: 10px; line-height: 1; color: var(--muted); }
  .modifier { border-style: dashed; border-color: var(--faint); }
  .masque { opacity: 0.45; }
</style>
