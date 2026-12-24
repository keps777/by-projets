<script lang="ts">
  import Volet from '../../../ui/Volet.svelte';
  import { choisirSoir } from '../depot.ts';
  import type { Personne } from '../modele.ts';

  let { ouvert, personnes, choisis, auj, onfermer }: { ouvert: boolean; personnes: Personne[]; choisis: Personne[]; auj: string; onfermer: () => void } = $props();

  let ids = $state<string[]>([]);
  let etait = false;
  $effect.pre(() => {
    if (ouvert && !etait) ids = choisis.map((p) => p.id);
    etait = ouvert;
  });
  const basculer = (id: string) => { ids = ids.includes(id) ? ids.filter((x) => x !== id) : ids.length < 3 ? [...ids, id] : ids; };
</script>

<Volet {ouvert} {onfermer} label="Pour qui prier">
  <div class="formulaire">
    <h2>Pour qui prier ce soir</h2>
    <p class="discret">Jusqu’à trois prénoms.</p>
    <div class="puces">
      {#each personnes as p (p.id)}<button type="button" class="puce" aria-pressed={ids.includes(p.id)} disabled={!ids.includes(p.id) && ids.length >= 3} onclick={() => basculer(p.id)}>{p.prenom}</button>{/each}
    </div>
    <button type="button" class="valider" disabled={!ids.length} onclick={() => { choisirSoir(auj, ids); onfermer(); }}>Garder</button>
  </div>
</Volet>
