<script lang="ts">
  // Deux à deux : deux personnes et leur endroit (spec §33).
  import { nouvelId } from '@core/ids.ts';
  import Volet from '../../../ui/Volet.svelte';
  import { equipe } from '../logique.ts';
  import type { Action } from '../modele.ts';
  import { changer, membres } from '../depot.ts';

  let { a, qui, onfermer }: { a: Action; qui: string | null; onfermer: () => void } = $props();
  let lieu = $state(''), choisis = $state<string[]>([]);

  let avant: string | null = null;
  $effect.pre(() => {
    if (qui !== null && qui !== avant) {
      const b = a.binomes.find((x) => x.id === qui);
      lieu = b?.lieu ?? ''; choisis = [...(b?.membres ?? [])];
    }
    avant = qui;
  });

  const gens = $derived(equipe(a, membres()));
  const basculer = (id: string) => { choisis = choisis.includes(id) ? choisis.filter((x) => x !== id) : [...choisis, id].slice(-2); };

  function enregistrer() {
    const b = { id: qui || nouvelId(), lieu: lieu.trim(), membres: [...choisis] };
    // Chacun n'est que dans un binôme à la fois.
    changer(a.id, (x) => {
      const autres = x.binomes.map((y) => (y.id === b.id ? b : { ...y, membres: y.membres.filter((m) => !b.membres.includes(m)) }));
      return { ...x, binomes: qui ? autres : [...autres, b] };
    });
    onfermer();
  }
</script>

<Volet ouvert={qui !== null} {onfermer} label="Binôme">
  <form class="formulaire" onsubmit={(e) => { e.preventDefault(); enregistrer(); }}>
    <h2>Deux à deux</h2>
    <p class="rubrique">Qui</p>
    <div class="puces">{#each gens as g (g.id)}<button type="button" class="puce" aria-pressed={choisis.includes(g.id)} onclick={() => basculer(g.id)}>{g.prenom}</button>{/each}</div>
    <label class="rubrique" for="actions-endroit">Où</label>
    <input id="actions-endroit" class="champ" bind:value={lieu} placeholder="Une allée, une entrée…" autocomplete="off" maxlength="30" />
    <button type="submit" class="noir" disabled={!choisis.length}>Enregistrer</button>
    {#if qui}<button type="button" class="lien gris" onclick={() => { changer(a.id, (x) => ({ ...x, binomes: x.binomes.filter((b) => b.id !== qui) })); onfermer(); }}>Supprimer le binôme</button>{/if}
  </form>
</Volet>
