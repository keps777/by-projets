<script lang="ts">
  // Les jours non envoyés des 14 derniers jours : un par un, ou tous en un seul message (spec §24).
  import { ajouterJours, jourSemaine } from '@core/dates.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { routeur } from '../../routeur.svelte.ts';
  import { atteint } from '../../screens/rapports/calcul.ts';
  import { jourAbrege, libelleJourLong } from '../../screens/rapports/periodes.ts';
  import Cadre from './Cadre.svelte';
  import Fanion from './Fanion.svelte';
  import LeMessage from './LeMessage.svelte';
  import PourQui from './PourQui.svelte';
  import Rond from './Rond.svelte';
  import { messageGroupe } from './logique.ts';
  import { compteRenduDuJour, noterJourEnvoye, type CompteRenduJour } from './envois.ts';
  import { etat, onglets } from './etat.svelte.ts';
  import { envoyer } from './partage.ts';
  import { bandeEnvois, recordEnvois, serieEnvois } from './vue.ts';

  const auj = $derived(aujourdhui());
  const jours = $derived(etat.retards.map((j) => compteRenduDuJour(etat.prepares, etat.donnees, j, etat.selection, etat.signature)));
  const groupe = $derived(messageGroupe(jours));
  const pret = $derived(etat.selection.length > 0);
  const tuiles = $derived(bandeEnvois(etat.envoyes, ajouterJours(auj, -1), etat.premier));
  const serie = $derived(serieEnvois(etat.envoyes, auj, etat.premier));
  const record = $derived(serie > 0 && serie >= recordEnvois(etat.envoyes));
  const nomJour = (j: string) => libelleJourLong(j).split(' ').slice(0, 2).join(' ');
  let messageOuvert = $state(false);

  async function envoyerUn(c: CompteRenduJour): Promise<void> {
    const destinataire = etat.destinataire;
    if (await envoyer(c.texte, libelleJourLong(c.jour))) noterJourEnvoye(c, destinataire);
  }
  function marquerTous(liste: CompteRenduJour[], destinataire: string): void { for (const c of liste) noterJourEnvoye(c, destinataire); messageOuvert = false; }
  async function envoyerTous(): Promise<void> {
    const liste = [...jours], destinataire = etat.destinataire;
    if (await envoyer(groupe, `${liste.length} comptes-rendus`)) marquerTous(liste, destinataire);
  }

  const cta = $derived(jours.length > 1 ? `Envoyer les ${jours.length} jours` : 'Envoyer ce jour');
  const action = $derived(jours.length ? { label: cta, onclick: (): void => void envoyerTous(), desactive: !pret } : etat.ids.length ? { label: 'Retour à aujourd’hui', onclick: (): void => routeur.aller('/compte-rendu') } : null);
  const lire = $derived(jours.length ? { onclick: () => (messageOuvert = true), desactive: !pret } : null);
</script>

<Cadre titre={jours.length ? 'Rattraper.' : 'À jour.'} surtitre="14 derniers jours" {action} {lire} onglets={onglets('rattraper')}>
  <div class="page">
    {#if !etat.ids.length}
      <p class="discret">Aucun point dans ton rapport. <a href="/reglages#points">Choisis ce que tu veux suivre</a>.</p>
    {:else}
      <PourQui />
      <p class="gros">
        {#if jours.length}
          <span class="nombre">{jours.length}</span>jour{jours.length > 1 ? 's' : ''} à envoyer
        {:else}
          <span class="nombre">{serie}</span>soir{serie > 1 ? 's' : ''} d’affilée{record ? ' · record' : ''}
        {/if}
      </p>
      <div class="tuiles">
        {#each tuiles as t (t.jour)}
          <div class="tuile">
            <span aria-hidden="true">{'LMMJVSD'[jourSemaine(t.jour)]}</span>
            {#if t.etat === 'avant'}
              <span role="img" aria-label="{libelleJourLong(t.jour)}, avant le début"><Fanion w={40} h={56} etat="avant" texte={String(Number(t.jour.slice(8)))} taille={20} /></span>
            {:else}
              <a href="/compte-rendu/jour/{t.jour}" aria-label="{libelleJourLong(t.jour)}, {t.etat === 'envoye' ? 'envoyé' : 'pas envoyé'}">
                <Fanion w={40} h={56} etat={t.etat} texte={String(Number(t.jour.slice(8)))} taille={20} />
              </a>
            {/if}
          </div>
        {/each}
      </div>

      {#if jours.length}
        <ul aria-label="Jours non envoyés">
          {#each jours as c (c.jour)}
            <li>
              <a href="/compte-rendu/jour/{c.jour}" aria-label="Relire le {libelleJourLong(c.jour)}">
                <span class="ligne"><span class="date" title={jourAbrege(c.jour)}>{nomJour(c.jour)}</span><span class="res">{c.choisis.filter((p) => atteint(p.ratio)).length}/{c.choisis.length} tenus ›</span></span>
                <span class="ronds">{#each c.choisis as p (p.point.id)}<Rond ratio={p.ratio} />{/each}</span>
              </a>
              <button type="button" disabled={!pret} aria-label="Envoyer le {libelleJourLong(c.jour)}" onclick={() => envoyerUn(c)}>Envoyer</button>
            </li>
          {/each}
        </ul>
      {:else}
        <p class="discret centre">Tout est à jour : aucun jour en attente.</p>
        <figure>
          <blockquote>« Ne nous lassons pas de faire le bien ; car nous moissonnerons au temps convenable, si nous ne nous relâchons pas. »</blockquote>
          <figcaption>Galates 6:9</figcaption>
        </figure>
      {/if}
    {/if}
  </div>

  <LeMessage ouvert={messageOuvert} surtitre="{jours.length} jour{jours.length > 1 ? 's' : ''} pour {etat.destinataire}" titre="Un seul message" texte={groupe} {cta} desactive={!pret}
    libelleCopie="Copier {jours.length > 1 ? 'les textes' : 'le texte'}" onfermer={() => (messageOuvert = false)} onenvoyer={() => void envoyerTous()} oncopie={() => marquerTous([...jours], etat.destinataire)} />
</Cadre>

<style>
  .page { display: flex; flex-direction: column; gap: 16px; margin-top: -8px; }
  .gros { margin: 0; display: flex; align-items: baseline; gap: 14px; font-size: 16px; color: var(--gris); }
  .nombre { font-family: var(--serif); font-size: 84px; line-height: 0.9; color: var(--encre); }
  .tuiles { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 10px 4px; }
  .tuile { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 12px; color: var(--gris); }
  .tuile a { display: flex; justify-content: center; min-width: 40px; }
  ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
  li { display: flex; align-items: center; gap: 12px; padding: 10px 12px 10px 16px; border: 1px solid var(--trait); border-radius: 16px; background: var(--carte-papier); }
  li a { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; color: var(--encre); text-decoration: none; }
  .ligne { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 10px; }
  .date { font-family: var(--serif); font-size: 21px; }
  .res { font-size: 13px; color: var(--gris); }
  .ronds { display: flex; flex-wrap: wrap; gap: 5px; }
  li button { flex: none; min-height: 44px; padding: 0 16px; border-radius: 22px; border: 1px solid var(--encre); background: none; color: var(--encre); font-size: 14px; font-weight: 600; }
  li button:disabled { opacity: 0.35; }
  .centre { text-align: center; margin: 12px 0 0; }
  figure { margin: 8px 8px 0; text-align: center; font-family: var(--serif); font-size: 21px; line-height: 1.4; }
  blockquote { margin: 0; }
  figcaption { font-family: var(--sans); font-size: 13px; color: var(--gris); margin-top: 10px; }
</style>
