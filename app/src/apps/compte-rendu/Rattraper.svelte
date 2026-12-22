<script lang="ts">
  // Les jours non envoyés des 14 derniers jours : un par un, ou tous en un seul message (spec §24).
  import Coque from '../commun/Coque.svelte';
  import { magasin } from '../../data/magasin.svelte.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { atteint, resumeCourt } from '../../screens/rapports/calcul.ts';
  import { premierJour } from '../../screens/rapports/donnees.ts';
  import { jourAbrege, libelleJourCourt, libelleJourLong } from '../../screens/rapports/periodes.ts';
  import Destinataire from './Destinataire.svelte';
  import { joursARattraper, messageGroupe } from './logique.ts';
  import { compteRenduDuJour, noterJourEnvoye, type CompteRenduJour } from './envois.ts';
  import { etat, onglets } from './etat.svelte.ts';
  import { copier, envoyer } from './partage.ts';

  const auj = $derived(aujourdhui());
  const envoyes = $derived(new Set(magasin.lignes.rapports.filter((r) => r.envoye_a).map((r) => r.jour)));
  const jours = $derived(etat.ids.length ? joursARattraper(auj, premierJour(auj), envoyes).map((j) => compteRenduDuJour(etat.prepares, etat.donnees, j, etat.selection, etat.signature)) : []);
  const groupe = $derived(messageGroupe(jours));
  const pret = $derived(etat.selection.length > 0);

  async function envoyerUn(c: CompteRenduJour): Promise<void> {
    const destinataire = etat.destinataire;
    if (await envoyer(c.texte, libelleJourLong(c.jour))) noterJourEnvoye(c, destinataire);
  }
  function marquerTous(liste: CompteRenduJour[], destinataire: string): void { for (const c of liste) noterJourEnvoye(c, destinataire); }
  async function envoyerTous(): Promise<void> {
    const liste = [...jours], destinataire = etat.destinataire;
    if (await envoyer(groupe, `${liste.length} comptes-rendus`)) marquerTous(liste, destinataire);
  }
  async function copierTous(): Promise<void> {
    const liste = [...jours], destinataire = etat.destinataire;
    if (await copier(groupe)) marquerTous(liste, destinataire);
  }

  const action = $derived(jours.length ? { label: jours.length > 1 ? `Envoyer les ${jours.length} jours` : 'Envoyer ce jour', onclick: () => void envoyerTous(), desactive: !pret } : null);
</script>

<Coque titre="Rattraper." surtitre="14 derniers jours" {action} onglets={onglets('rattraper')}>
  <div class="page">
    {#if !jours.length}
      <p class="discret">Tout est à jour : aucun jour en attente.</p>
    {:else}
      <Destinataire />
      <section aria-label="Jours non envoyés">
        <h2 class="rubrique">{jours.length} jour{jours.length > 1 ? 's' : ''} non envoyé{jours.length > 1 ? 's' : ''}</h2>
        <ul class="filets">
          {#each jours as c (c.jour)}
            <li>
              <a href="/compte-rendu/jour/{c.jour}" aria-label="Relire le {libelleJourLong(c.jour)}">
                <span class="date">{jourAbrege(c.jour)} {libelleJourCourt(c.jour)}</span>
                <span class="res">{c.choisis.filter((p) => atteint(p.ratio)).length}/{c.choisis.length} tenus · {resumeCourt(c.choisis, etat.signature.langue, 3)}</span>
              </a>
              <button type="button" class="puce" disabled={!pret} aria-label="Envoyer le {libelleJourLong(c.jour)}" onclick={() => envoyerUn(c)}>Envoyer</button>
            </li>
          {/each}
        </ul>
        <button type="button" class="lien" disabled={!pret} onclick={copierTous}>Copier {jours.length > 1 ? 'les textes' : 'le texte'}</button>
      </section>
    {/if}
  </div>
</Coque>

<style>
  .page { display: flex; flex-direction: column; gap: 24px; }
  h2.rubrique { font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; margin: 0 0 4px; }
  ul { list-style: none; margin: 0; padding: 0; }
  li { display: flex; align-items: center; gap: 12px; min-height: 64px; }
  a { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; padding: 10px 0; color: var(--encre); text-decoration: none; }
  .date { font-weight: 700; font-size: 15px; }
  .res { font-size: 13px; color: var(--gris); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .puce { flex: none; min-height: 44px; border-radius: 22px; }
  .lien { min-height: 44px; }
</style>
