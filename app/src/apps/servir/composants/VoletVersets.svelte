<script lang="ts">
  import Volet from '../../../ui/Volet.svelte';
  import { citation } from '../logique.ts';
  import { VERSETS, type Verset } from '../modele.ts';
  import { copier } from '../partage.ts';

  let { ouvert, onfermer, pour = null, onrepondre = null }: { ouvert: boolean; onfermer: () => void; pour?: string | null; onrepondre?: ((v: Verset) => void) | null } = $props();
</script>

<Volet {ouvert} {onfermer} label="Versets">
  <div class="formulaire">
    <h2>Versets</h2>
    <p class="discret">Louis Segond 1910.</p>
    <ul class="versets">
      {#each VERSETS as v (v.ref)}
        <li class="epaisse">
          <p class="rubrique">{v.sujet}</p>
          <p class="texte">« {v.texte} »</p>
          <p class="discret">{v.ref}</p>
          <div class="deux">
            <button type="button" class="bouton" class:seul={!pour} aria-label="Copier {v.ref}" onclick={() => copier(citation(v), 'Verset copié')}>Copier</button>
            {#if pour && onrepondre}<button type="button" class="bouton" aria-label="Répondre avec {v.ref}" onclick={() => onrepondre(v)}>Répondre à {pour}</button>{/if}
          </div>
        </li>
      {/each}
    </ul>
  </div>
</Volet>
