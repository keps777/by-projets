<script lang="ts">
  // 2. L'arbre des miens.
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Arbre from '../dessins/Arbre.svelte';
  import Rang from '../composants/Rang.svelte';
  import Vide from '../composants/Vide.svelte';
  import FormProche from '../composants/FormProche.svelte';
  import { ETAPES, gesteDe, type Proche } from '../modele.ts';
  import { quand } from '../formats.ts';
  import { proches } from '../magasin.ts';
  import { onglets } from '../onglets.ts';

  const gens = $derived([...proches()].sort((a, b) => a.cree.localeCompare(b.cree) || a.nom.localeCompare(b.nom, 'fr')));
  const rangs = $derived([...gens].sort((a, b) => Number(!!b.question) - Number(!!a.question)));
  let ajout = $state(false);

  const sous = (p: Proche) =>
    p.question ? 'Une question t’attend'
    : p.prochain ? `${gesteDe(p.prochain.genre).nom}${p.prochain.jour ? ' · ' + quand(p.prochain.jour, aujourdhui()) : ''}`
    : p.lien || ETAPES.find((e) => e.id === p.etape)?.nom || 'Dans ta prière';
</script>

<Coque titre="Ma famille" surtitre="{gens.length} proche{gens.length > 1 ? 's' : ''}" retour="/winning-famille" action={{ label: 'Ajouter un proche', onclick: () => (ajout = true) }} onglets={onglets('jour')}>
  <Arbre {gens} />
  <ul class="legende" aria-label="Légende">
    {#each [...ETAPES].reverse() as e (e.id)}<li><i class={e.id}></i>{e.nom}</li>{/each}
  </ul>
  {#if gens.length}
    <div class="pile">
      {#each rangs as p (p.id)}<Rang icone={p.question ? 'question' : 'goutte'} titre={p.nom} sous={sous(p)} href="/winning-famille/proche/{p.id}" />{/each}
    </div>
  {:else}
    <Vide titre="L’arbre attend ses noms" texte="Chaque proche ajouté prend une branche." />
  {/if}
  <FormProche ouvert={ajout} onfermer={() => (ajout = false)} />
</Coque>

<style>
  .legende { list-style: none; display: flex; justify-content: space-between; margin: 8px 0 0; padding: 0; font-size: 12px; color: var(--gris); }
  li { display: flex; align-items: center; gap: 7px; }
  i { width: 12px; height: 12px; border-radius: 6px; box-sizing: border-box; border: 1px solid var(--gris); }
  i.jesus { background: var(--encre); border-color: var(--encre); }
  i.cherche { border: 2.500px solid var(--encre); }
  i.prie { border-style: dashed; }
</style>
