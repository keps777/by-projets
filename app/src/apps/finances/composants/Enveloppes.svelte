<script lang="ts">
  // Les enveloppes « à vivre » : créer, corriger, supprimer.
  import { ecrireEnveloppe, ecrirePaie, nouveau, supprimerEnveloppe } from '../depot.ts';
  import { champ, dollars, lireMontant, libelleSur, REFUS_NUMERO } from '../logique/argent.ts';
  import { vue } from '../etat.svelte.ts';
  import Montant from './Montant.svelte';
  import Supprimer from './Supprimer.svelte';

  let edition = $state<string | null>(null);
  let nom = $state('');
  let montant = $state('');
  let erreur = $state('');
  const suggestions = $derived(['Nourriture', 'Transport', 'Libre'].filter((s) => !vue.tout.enveloppes.some((e) => e.nom.toLowerCase() === s.toLowerCase())));
  const total = $derived(vue.tout.enveloppes.reduce((t, e) => t + e.parPaie, 0));

  function ouvrir(id: string | null) {
    const e = vue.tout.enveloppes.find((x) => x.id === id);
    edition = id; nom = e?.nom ?? ''; montant = champ(e?.parPaie ?? 0); erreur = '';
  }
  function garder(ev: SubmitEvent) {
    ev.preventDefault();
    const cents = lireMontant(montant), titre = nom.trim();
    if (!titre) erreur = 'Donne un nom à l’enveloppe.';
    else if (!libelleSur(titre)) erreur = REFUS_NUMERO;
    else if (cents === null) erreur = 'Écris le montant prévu par paie.';
    else {
      const e = vue.tout.enveloppes.find((x) => x.id === edition);
      const id = e?.id ?? nouveau();
      ecrireEnveloppe({ id, nom: titre, parPaie: cents, ordre: e?.ordre ?? Date.now() });
      // La paie en cours déjà validée suit le nouveau montant.
      const p = vue.paie;
      if (p?.validee) ecrirePaie({ ...p, enveloppes: { ...p.enveloppes, [id]: cents } });
      ouvrir(null);
    }
  }
</script>

<h2 class="titre-bloc">Enveloppes à vivre</h2>
{#each vue.tout.enveloppes as e (e.id)}
  <button type="button" class="carte ligne" onclick={() => ouvrir(e.id)}>
    <span class="grand"><b>{e.nom}</b></span><span class="somme">{dollars(e.parPaie)}</span>
  </button>
{:else}
  <p class="vide">Aucune enveloppe. Ce sont les parts de ta paie pour vivre : ce que tu peux dépenser en vient.</p>
{/each}
{#if total}<p class="vide">Total par paie : {dollars(total)}</p>{/if}

<form onsubmit={garder}>
  {#if !edition && suggestions.length}
    <div class="choix">{#each suggestions as s (s)}<button type="button" class="puce" onclick={() => (nom = s)}>{s}</button>{/each}</div>
  {/if}
  <label class="bloc"><span>{edition ? 'Nom de l’enveloppe' : 'Nouvelle enveloppe'}</span><input class="champ" bind:value={nom} maxlength="40" /></label>
  <Montant libelle="Prévu par paie" bind:valeur={montant} />
  {#if erreur}<p class="alerte" role="alert">{erreur}</p>{/if}
  <button type="submit" class="puce">{edition ? 'Enregistrer l’enveloppe' : 'Ajouter l’enveloppe'}</button>
  {#if edition}
    <button type="button" class="lien gris" onclick={() => ouvrir(null)}>Annuler</button>
    <Supprimer libelle="Supprimer l’enveloppe" onconfirme={() => { supprimerEnveloppe(edition!); ouvrir(null); }} />
  {/if}
</form>
