<script lang="ts">
  // Les étapes jusqu'au mariage et le mois visé, que je choisis et change.
  import Coque from '../../../commun/Coque.svelte';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import Feuillet from '../../composants/Feuillet.svelte';
  import type { Saisir } from '../../composants/feuillet.ts';
  import Rang from '../../composants/Rang.svelte';
  import { cibleTitre, delaiEnMots } from '../../compagne.ts';
  import { ajouterEtape, cocherEtape, etapesEnOrdre, mariage } from '../../depot.ts';
  import { jourEnMots, nomDe } from '../../logique.ts';
  import { prenom } from '../../magasin.ts';
  import { onglets } from '../../onglets.ts';
  import { ETAPES } from '../../propositions.ts';
  import { saisirCible, saisirEtape } from './saisies.ts';

  const auj = $derived(aujourdhui());
  const cible = $derived(mariage().cible);
  const liste = $derived(etapesEnOrdre());
  let saisie = $state<Saisir | null>(null);
</script>

<Coque relief surtitre={`${nomDe(prenom())} et Moi`} titre={cible ? cibleTitre(cible) : 'Les étapes'} action={{ label: 'Ajouter une étape', onclick: () => (saisie = saisirEtape()) }} onglets={onglets('etapes')}>
  <button type="button" class="epaisse ligne-carte" onclick={() => (saisie = saisirCible())}>
    <span class="pastille" aria-hidden="true">◎</span>
    <span class="corps"><strong>{cible ? 'Le mois visé' : 'Choisir le mois visé'}</strong><small>{cible ? `${cibleTitre(cible)} · ${delaiEnMots(cible, auj)}` : 'Aucune date pour l’instant'}</small></span>
  </button>

  <h2>Les étapes</h2>
  {#if liste.length}
    <section class="epaisse" aria-label="Les étapes">
      {#each liste as e (e.id)}
        <Rang texte={e.texte} coche={!!e.fait} oncoche={() => cocherEtape(e.id)} onouvrir={() => (saisie = saisirEtape(e))} petit={e.fait ? `Franchie le ${jourEnMots(e.fait, auj)}` : ''} />
      {/each}
    </section>
  {:else}
    <p class="discret vide-ligne">Rien encore. Écris tes étapes, ou pars de celles-ci et change-les : {ETAPES.join(', ').toLowerCase()}.</p>
    <div class="liens"><button type="button" class="lien" onclick={() => ETAPES.forEach(ajouterEtape)}>Prendre les étapes proposées</button></div>
  {/if}
</Coque>

<Feuillet {saisie} onfermer={() => (saisie = null)} />
