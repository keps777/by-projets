<script lang="ts">
  // Créer, corriger ou supprimer un engagement.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Supprimer from '../../finances/composants/Supprimer.svelte';
  import { libelleSur, lireMontant, REFUS_NUMERO } from '../../finances/logique/argent.ts';
  import { nouveau } from '../../finances/depot.ts';
  import { ecrireEngagement, supprimerEngagement } from '../depot.ts';
  import { vue } from '../etat.svelte.ts';
  import { GENRES, type GenreEngagement } from '../modele.ts';
  import { BASE } from '../onglets.ts';

  let { id = '' }: { id?: string } = $props();
  // svelte-ignore state_referenced_locally
  const depart = vue.engagements.find((x) => x.id === id);
  let genre = $state<GenreEngagement>(depart?.genre ?? 'promesse');
  let titre = $state(depart?.titre ?? '');
  let montant = $state('');
  let sansMontant = $state(false);
  let echeance = $state(depart?.echeance ?? '');
  let priere = $state(depart?.priere ?? '');
  let temoignage = $state(depart?.temoignage ?? '');

  const lu = $derived(montant.trim() ? lireMontant(montant) : null);
  const refuse = $derived(!libelleSur(titre));
  const pret = $derived(!!titre.trim() && !refuse && (!montant.trim() || !!lu));
  // svelte-ignore state_referenced_locally
  const retour = id ? `${BASE}/engagement/${id}` : `${BASE}/engagements`;

  function enregistrer() {
    if (!pret) return;
    const cible = sansMontant ? null : lu ?? depart?.cible ?? null;
    ecrireEngagement({ id: id || nouveau(), genre, titre, cible, echeance: echeance || null, priere, temoignage, cree: depart?.cree ?? vue.jour, tenu: depart?.tenu ?? null });
    dire('Enregistré.');
    routeur.retour(retour);
  }
  function supprimer() {
    routeur.aller(`${BASE}/engagements`, true);
    supprimerEngagement(id);
    dire('Engagement supprimé.');
  }
</script>

<Coque relief titre={id ? 'Corriger.' : 'Promettre.'} surtitre={id ? 'Mon engagement' : 'Nouvel engagement'} {retour}
  action={{ label: 'Enregistrer', onclick: enregistrer, desactive: !pret }}>
  {#if id && !depart}
    <p class="discret">Cet engagement n’existe plus.</p>
  {:else}
    <div class="choix" role="group" aria-label="Genre">
      {#each Object.entries(GENRES) as [g, nom] (g)}<button type="button" class="puce" aria-pressed={genre === g} onclick={() => (genre = g as GenreEngagement)}>{nom}</button>{/each}
    </div>
    <label class="bloc"><span class="rubrique">Quoi ?</span><input class="champ" bind:value={titre} maxlength="60" /></label>
    {#if refuse}<p class="alerte" role="alert">{REFUS_NUMERO}</p>{/if}
    <label class="bloc"><span class="rubrique">{depart?.cible ? 'Nouveau montant visé (vide : inchangé)' : 'Montant visé (facultatif)'}</span>
      <input class="champ" type="text" inputmode="decimal" autocomplete="off" placeholder={depart?.cible ? '•••• $' : '0 $'} bind:value={montant} disabled={sansMontant} />
    </label>
    {#if depart?.cible}<label class="case"><input type="checkbox" bind:checked={sansMontant} /> <span>Retirer le montant visé</span></label>{/if}
    <label class="bloc"><span class="rubrique">Pour quand ? (facultatif)</span><input class="champ" type="date" bind:value={echeance} /></label>
    <label class="bloc"><span class="rubrique">Ma prière</span><textarea class="champ" rows="3" bind:value={priere}></textarea></label>
    <label class="bloc"><span class="rubrique">Témoignage</span><textarea class="champ" rows="3" bind:value={temoignage}></textarea></label>
    {#if id}<Supprimer libelle="Supprimer l’engagement" onconfirme={supprimer} /><p class="discret">Les dons déjà notés restent.</p>{/if}
  {/if}
</Coque>
