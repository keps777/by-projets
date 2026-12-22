<script lang="ts">
  // L'historique d'un papier : lignes datées, à ajouter, corriger, retirer.
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { jourLong } from '../dates.ts';
  import { ajouterEvenement, corrigerEvenement, retirerEvenement } from '../depot.ts';
  import { REFUS, ressembleAUnNumero } from '../garde.ts';
  import type { Evenement, Papier } from '../modele.ts';

  let { papier }: { papier: Papier } = $props();
  /** '' : rien d'ouvert ; 'nouveau' ; sinon l'identifiant de la ligne corrigée. */
  let ouvert = $state('');
  let jour = $state('');
  let texte = $state('');
  let erreur = $state('');

  function ouvrir(e?: Evenement): void {
    ouvert = e?.id ?? 'nouveau';
    jour = e?.jour ?? aujourdhui();
    texte = e?.texte ?? '';
    erreur = '';
  }

  function garder(ev: SubmitEvent): void {
    ev.preventDefault();
    if (!texte.trim() || !jour) { erreur = 'Il faut une date et quelques mots.'; return; }
    if (ressembleAUnNumero(texte)) { erreur = REFUS; return; }
    if (ouvert === 'nouveau') ajouterEvenement(papier.id, jour, texte);
    else corrigerEvenement(papier.id, ouvert, jour, texte);
    ouvert = '';
  }
</script>

<h2 class="titre-bloc">Historique</h2>
<div class="filets">
  {#each papier.historique as e (e.id)}
    <button type="button" class="rang" onclick={() => ouvrir(e)} aria-label="Corriger : {e.texte}">
      <span><span class="discret date">{jourLong(e.jour)}</span><span class="texte">{e.texte}</span></span>
      <span class="discret">›</span>
    </button>
  {/each}
</div>
{#if !papier.historique.length && !ouvert}<p class="discret">Rien de noté : une demande déposée, un appel, un renouvellement.</p>{/if}

{#if ouvert}
  <form class="champs" onsubmit={garder}>
    <label>Date<input class="champ" type="date" bind:value={jour} /></label>
    <label>Ce qui s’est passé<textarea class="champ" rows="2" bind:value={texte}></textarea></label>
    {#if erreur}<p class="erreur" role="alert">{erreur}</p>{/if}
    <div class="actions">
      <button type="submit" class="puce" aria-pressed="true">Garder la ligne</button>
      <button type="button" class="lien gris" onclick={() => (ouvert = '')}>Annuler</button>
      {#if ouvert !== 'nouveau'}<button type="button" class="lien gris" onclick={() => { retirerEvenement(papier.id, ouvert); ouvert = ''; }}>Retirer</button>{/if}
    </div>
  </form>
{:else}
  <button type="button" class="lien" onclick={() => ouvrir()}>Ajouter à l’historique</button>
{/if}

<style>
  .date { display: block; font-size: 13px; }
  .texte { display: block; overflow-wrap: anywhere; }
</style>
