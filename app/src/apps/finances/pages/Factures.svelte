<script lang="ts">
  // Les factures : montant, rythme, prochaine échéance, payée.
  import { ajouterJours } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Montant from '../composants/Montant.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import { ecrireFacture, marquerPayee, nouveau, supprimerFacture } from '../depot.ts';
  import { vue } from '../etat.svelte.ts';
  import { champ, dollars, libelleSur, lireMontant, REFUS_NUMERO } from '../logique/argent.ts';
  import { dateLongue } from '../logique/dates.ts';
  import { clePayee, joursDe, partReguliere, reserveAvant } from '../logique/factures.ts';
  import { RYTHMES } from '../rythmes.ts';
  import { onglets } from '../onglets.ts';
  import type { Facture, Rythme } from '../logique/types.ts';

  const lisser = $derived(vue.tout.reglages?.lisser !== false);
  const part = $derived(vue.tout.factures.reduce((t, f) => t + partReguliere(f), 0));
  const reserve = $derived(vue.plan ? reserveAvant(vue.plan.reglages, vue.tout.factures, vue.tout.paies, vue.periode.suivante) : 0);
  let edition = $state<string | null>(null);
  let ouverte = $state(routeur.params.has('nouvelle'));
  let nom = $state('');
  let montant = $state('');
  let rythme = $state<Rythme>('mois');
  let debut = $state(vue.jour);
  let erreur = $state('');

  // La prochaine échéance : la première non payée depuis deux semaines en arrière.
  const lignes = $derived(vue.tout.factures.map((f) => {
    const jours = joursDe(f, ajouterJours(vue.jour, -14), ajouterJours(vue.jour, 400));
    const jour = jours.find((j) => j >= vue.jour || !vue.tout.payees.has(clePayee(f.id, j))) ?? null;
    return { f, jour, payee: jour ? vue.tout.payees.has(clePayee(f.id, jour)) : false };
  }));

  function ouvrir(f: Facture | null) {
    edition = f?.id ?? null; ouverte = true; erreur = '';
    nom = f?.nom ?? ''; montant = champ(f?.cents ?? 0); rythme = f?.rythme ?? 'mois'; debut = f?.debut ?? vue.jour;
    document.querySelector('.defile')?.scrollTo({ top: 0 });
  }
  function garder() {
    const cents = lireMontant(montant), titre = nom.trim();
    if (!titre) erreur = 'Donne un nom à la facture.';
    else if (!libelleSur(titre)) erreur = REFUS_NUMERO;
    else if (!cents) erreur = 'Écris le montant.';
    else if (!debut) erreur = 'Choisis la première date.';
    else { ecrireFacture({ id: edition ?? nouveau(), nom: titre, cents, rythme, debut }); ouverte = false; }
  }
</script>

<Coque titre="Mes factures" surtitre="Charges" retour="/finances/calendrier" onglets={onglets('cahier')}
  action={ouverte ? { label: 'Enregistrer la facture', onclick: garder } : { label: 'Ajouter une facture', onclick: () => ouvrir(null) }}>
  {#if ouverte}
    <label class="bloc"><span>Nom</span><input class="champ" bind:value={nom} maxlength="40" /></label>
    <Montant libelle="Montant" bind:valeur={montant} />
    <div class="choix" role="group" aria-label="Rythme">
      {#each RYTHMES as [k, n] (k)}<button type="button" class="puce" aria-pressed={rythme === k} onclick={() => (rythme = k)}>{n}</button>{/each}
    </div>
    <label class="bloc"><span>Première date</span><input class="champ" type="date" bind:value={debut} /></label>
    {#if erreur}<p class="alerte" role="alert">{erreur}</p>{/if}
    <button type="button" class="lien gris" onclick={() => (ouverte = false)}>Annuler</button>
    {#if edition}<Supprimer libelle="Supprimer la facture" onconfirme={() => { supprimerFacture(edition!); ouverte = false; }} />{/if}
  {/if}
  {#if !ouverte && vue.tout.factures.length && vue.plan}
    <div class="carte">
      {#if lisser}
        <span class="ligne"><span class="grand"><b>Part par paie</b><span class="petit">Mensuel × 12 ÷ 26, annuel ÷ 26</span></span><span class="somme">{dollars(part)}</span></span>
        <span class="petit">Réserve attendue avant la prochaine paie : {dollars(reserve)}.</span>
      {:else}
        <span class="petit">Non lissées : chaque paie porte les factures qui tombent dans ses deux semaines.</span>
      {/if}
      <a class="lien" href="/finances/reglages">{lisser ? 'Ne plus lisser' : 'Lisser les factures'}</a>
    </div>
  {/if}
  {#each lignes as { f, jour, payee } (f.id)}
    <div class="carte">
      <button type="button" class="ligne tout" onclick={() => ouvrir(f)}>
        <span class="grand"><b>{f.nom}</b><span class="petit">{RYTHMES.find(([k]) => k === f.rythme)?.[1]}{jour ? ` · ${dateLongue(jour)}` : ' · terminée'}</span></span>
        <span class="somme">{dollars(f.cents)}</span>
      </button>
      {#if jour}
        <button type="button" class="puce" aria-pressed={payee} onclick={() => marquerPayee(f.id, jour, !payee)}>{payee ? '✓ Payée' : 'Marquer payée'}</button>
      {/if}
    </div>
  {:else}
    {#if !ouverte}<p class="vide">Aucune facture. Loyer, téléphone, abonnements : elles entrent dans les charges de la paie où elles tombent.</p>{/if}
  {/each}
</Coque>

<style>
  .tout { width: 100%; background: none; border: 0; padding: 0; text-align: left; color: var(--encre); font: inherit; margin-bottom: 8px; }
</style>
