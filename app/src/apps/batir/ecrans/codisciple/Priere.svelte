<script lang="ts">
  import { moisDe } from '@core/dates.ts';
  import Coque from '../../../commun/Coque.svelte';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import Feuillet from '../../composants/Feuillet.svelte';
  import type { Saisir } from '../../composants/feuillet.ts';
  import Rang from '../../composants/Rang.svelte';
  import { priees, sujets } from '../../depot.ts';
  import { jourEnMots, nomDe, pluriel } from '../../logique.ts';
  import { prenom } from '../../magasin.ts';
  import { onglets } from '../../onglets.ts';
  import Sujets from './Sujets.svelte';
  import { saisirSujet } from './saisies.ts';

  const auj = $derived(aujourdhui());
  const nom = $derived(nomDe(prenom()));
  const tous = $derived(sujets.tous().sort((a, b) => a.cree.localeCompare(b.cree)));
  const exauces = $derived(tous.filter((s) => s.exauce));
  const mois = $derived(priees().filter((p) => moisDe(p.jour) === moisDe(auj)).length);
  let saisie = $state<Saisir | null>(null);
</script>

<Coque relief surtitre={`${nom} et Moi`} titre="La prière" action={{ label: 'Un sujet pour lui', onclick: () => (saisie = saisirSujet('eux')) }} onglets={onglets('priere')}>
  <p class="discret bt-intro">{mois ? `Tu as prié pour lui ${pluriel(mois, 'jour')} ce mois.` : 'Aucun jour de prière noté ce mois.'}</p>
  <h2>Pour {nom}</h2>
  <section class="epaisse" aria-label="Pour lui">
    <Sujets liste={tous.filter((s) => s.pour === 'eux' && !s.exauce)} pour="eux" onouvrir={(s) => (saisie = saisirSujet('eux', s))} />
    <button type="button" class="bt-ajout" onclick={() => (saisie = saisirSujet('eux'))}>+ Ajouter un sujet pour lui</button>
  </section>

  <h2>Pour moi</h2>
  <section class="epaisse" aria-label="Pour moi">
    <Sujets liste={tous.filter((s) => s.pour === 'moi' && !s.exauce)} pour="moi" onouvrir={(s) => (saisie = saisirSujet('moi', s))} />
    <button type="button" class="bt-ajout" onclick={() => (saisie = saisirSujet('moi'))}>+ Ajouter un sujet pour moi</button>
  </section>
  <p class="discret vide-ligne">{nom} n’écrit rien ici : « Il a prié », c’est toi qui le notes quand il te le dit.</p>

  {#if exauces.length}
    <h2>Exaucés</h2>
    <section class="epaisse" aria-label="Exaucés">
      {#each exauces as s (s.id)}<Rang texte={s.texte} petit={`${s.pour === 'moi' ? 'Pour moi' : 'Pour lui'} · ${jourEnMots(s.exauce!, auj)}`} onouvrir={() => (saisie = saisirSujet(s.pour, s))} />{/each}
    </section>
  {/if}
</Coque>

<Feuillet {saisie} onfermer={() => (saisie = null)} />
