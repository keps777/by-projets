<script lang="ts">
  import { lundiDe } from '@core/dates.ts';
  import Coque from '../../../commun/Coque.svelte';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import Feuillet from '../../composants/Feuillet.svelte';
  import type { Saisir } from '../../composants/feuillet.ts';
  import Rang from '../../composants/Rang.svelte';
  import { defis } from '../../depot.ts';
  import { jourEnMots, nomDe } from '../../logique.ts';
  import { prenom } from '../../magasin.ts';
  import { onglets } from '../../onglets.ts';
  import { DEFIS } from '../../propositions.ts';
  import Defi from './Defi.svelte';
  import { saisirDefi } from './saisies.ts';

  const auj = $derived(aujourdhui());
  const nom = $derived(nomDe(prenom()));
  const courant = $derived(defis.un(lundiDe(auj)));
  const passes = $derived(defis.tous().filter((d) => d.id < lundiDe(auj)).sort((a, b) => b.id.localeCompare(a.id)));
  let saisie = $state<Saisir | null>(null);
  const prendre = (texte = '') => { saisie = saisirDefi(nom, courant, texte); };
</script>

<Coque relief surtitre={`${nom} et Moi`} titre="Nos défis" action={{ label: courant ? 'Changer le défi de la semaine' : 'Choisir le défi de la semaine', onclick: () => prendre() }} onglets={onglets('defis')}>
  <Defi />

  {#if passes.length}
    <h2>Les semaines passées</h2>
    <section class="epaisse" aria-label="Les semaines passées">
      {#each passes.slice(0, 8) as d (d.id)}
        <Rang texte={d.texte} petit={`Semaine du ${jourEnMots(d.id, auj)} · moi ${d.moi}/${d.cible} · ${nom} ${d.lui}/${d.cible}`} onouvrir={() => (saisie = saisirDefi(nom, d))} />
      {/each}
    </section>
  {/if}

  <h2>Des idées</h2>
  <section class="epaisse" aria-label="Des idées de défis">
    {#each DEFIS as d (d)}<Rang texte={d} onouvrir={() => prendre(d)} />{/each}
  </section>
</Coque>

<Feuillet {saisie} onfermer={() => (saisie = null)} />
