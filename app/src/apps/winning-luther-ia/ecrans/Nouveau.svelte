<script lang="ts">
  // Une rencontre : un prénom, une étape, un prochain pas. Rien d'autre.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { toasts } from '../../../ui/toast.svelte.ts';
  import ChoixPas from '../composants/ChoixPas.svelte';
  import { ETAPES, type Etape } from '../modele.ts';
  import { ajouterPersonne } from '../depot.ts';
  import { BASE } from '../onglets.ts';

  let prenom = $state(''), etape = $state<Etape>('interesse'), texte = $state(''), jour = $state('');

  function garder() {
    const id = ajouterPersonne({ prenom, etape, suite: { texte: texte || (jour ? 'Revoir' : ''), jour: jour || null } });
    toasts.dire('Gardé.');
    routeur.aller(`${BASE}/personne/${id}`, true);
  }
</script>

<Coque relief titre="Une rencontre" retour="{BASE}/personnes" action={{ label: 'Garder', desactive: !prenom.trim(), onclick: garder }}>
  <label class="wl-champ prenom">Prénom seulement<input class="champ" bind:value={prenom} maxlength="30" autocomplete="off" autocapitalize="words" /></label>
  <p class="wl-note">Ni nom de famille, ni numéro, ni rien de sa vie privée ou de sa santé.</p>

  <h2 class="rubrique wl-etiq">Où en est la personne ?</h2>
  <div class="wl-puces" role="group" aria-label="Étape">
    {#each ETAPES as e (e.cle)}<button type="button" class="puce" aria-pressed={etape === e.cle} onclick={() => (etape = e.cle)}>{e.nom}</button>{/each}
  </div>

  <h2 class="rubrique wl-etiq">Ton prochain pas</h2>
  <ChoixPas {etape} bind:texte bind:jour />
</Coque>

<style>
  .prenom { margin-top: 0; }
</style>
