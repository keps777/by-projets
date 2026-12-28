<script lang="ts">
  // Les objectifs, modifiables.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { toasts } from '../../../ui/toast.svelte.ts';
  import Compteur from '../composants/Compteur.svelte';
  import { REGLAGES } from '../modele.ts';
  import { regler, reglages } from '../depot.ts';
  import { BASE, onglets } from '../onglets.ts';

  let r = $state({ ...reglages() });
  const LIGNES = [
    ['video', 'Vidéos par semaine', 1], ['linkedin', 'Publications LinkedIn par semaine', 1], ['tournoi', 'Tournois par semaine', 1],
    ['ateliers', 'Ateliers par mois', 1], ['demandes', 'Demandes de mentorat par mois', 10], ['places', 'Places par vague', 10]
  ] as const;

  function garder() {
    regler({ ...$state.snapshot(r), echeance: r.echeance || REGLAGES.echeance });
    toasts.dire('Objectifs gardés.');
    routeur.retour(`${BASE}/parcours`);
  }
</script>

<Coque relief titre="Mes objectifs" retour="{BASE}/parcours" onglets={onglets('parcours')} action={{ label: 'Garder les objectifs', onclick: garder }}>
  {#each LIGNES as [cle, nom, pas] (cle)}
    <h2 class="rubrique wl-etiq">{nom}</h2>
    <Compteur {nom} valeur={r[cle]} {pas} onchange={(n) => (r[cle] = n)} />
  {/each}
  <label class="wl-champ">Échéance<input class="champ" type="date" bind:value={r.echeance} /></label>
</Coque>
