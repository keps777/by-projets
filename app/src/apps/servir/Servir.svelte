<script lang="ts">
  // Servir (spec §34). Sous-pages : semaine, episodes, personnes, cahier, retour[?p=<personne>|c=<conversation>].
  import Coque from '../commun/Coque.svelte';
  import { routeur } from '../../routeur.svelte.ts';
  import Semaine from './ecrans/Semaine.svelte';
  import Episodes from './ecrans/Episodes.svelte';
  import Personnes from './ecrans/Personnes.svelte';
  import Cahier from './ecrans/Cahier.svelte';
  import Retour from './ecrans/Retour.svelte';
  import { conversation } from './depot.ts';
  import { onglets } from './onglets.ts';
  import './servir.css';

  let { params: _ = {} }: { params?: Record<string, string> } = $props();
  const vue = $derived(routeur.chemin.replace(/^\/servir\/?/, '').replace(/\/+$/, ''));
  const c = $derived(routeur.params.get('c'));
  const p = $derived(routeur.params.get('p'));
</script>

<div class="servir signet relief">
  {#if vue === 'episodes'}<Episodes />
  {:else if vue === 'personnes'}<Personnes />
  {:else if vue === 'cahier'}<Cahier />
  {:else if vue === 'retour'}
    {#key `${c}|${p}`}
      {#if !c}<Retour pour={p} />
      {:else if conversation(c)}<Retour c={conversation(c)} />
      {:else}<Coque relief titre="Page introuvable" retour="/servir/cahier" onglets={onglets('cahier')}><p class="discret">Cette page du cahier n’existe plus.</p></Coque>{/if}
    {/key}
  {:else}<Semaine />{/if}
</div>
