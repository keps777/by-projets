<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import MonTemps from '../composants/MonTemps.svelte';
  import Objectifs from '../composants/Objectifs.svelte';
  import CartesBulletins from '../composants/CartesBulletins.svelte';
  import FeuilleBulletin from '../composants/FeuilleBulletin.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { amenLibre, lancerChrono } from '../chrono.svelte.ts';
  import { objectifs } from '../objectifs-ll.svelte.ts';
  import { arreterChrono, bulletins, ecrireSeance, etatChrono, seances, secondesChrono } from '../magasin.svelte.ts';
  import { aObeir, duree, dureeChrono } from '../logique.ts';
  import { amen, jourCourt, jourEnLettres, ui } from '../etat.svelte.ts';
  import { onglets } from '../onglets.ts';

  const jour = $derived(aujourdhui());
  const dite = $derived(aObeir(seances(), jour));
  const hier = $derived.by(() => {
    if (!dite) return '';
    const jours = Math.round((Date.parse(jour) - Date.parse(dite.jour)) / 86400000);
    return jours === 0 ? 'Aujourd’hui, tu as dit' : jours === 1 ? 'Hier, tu as dit' : `Le ${jourCourt(dite.jour)}, tu as dit`;
  });

  const etat = $derived(etatChrono());
  const libre = $derived(!!ui.libre && etat !== 'repos');
  const action = $derived(
    ui.priere ? { label: `${ui.priere.depuis === null ? 'Reprendre la prière' : 'Revenir à la prière'} · ${dureeChrono(secondesChrono())}`, onclick: () => routeur.aller('/priere/seance') }
      : libre || etat === 'cours' ? { label: `Revenir au chrono · ${dureeChrono(secondesChrono())}`, onclick: () => lancerChrono() }
        : etat === 'arret' ? { label: `Enregistrer mon temps · ${duree(secondesChrono())}`, onclick: () => (ui.fin = true) }
          : { label: 'Lancer le chrono', onclick: () => lancerChrono() });
  const secondaire = $derived(
    ui.priere ? { label: 'Terminer', onclick: () => { amen(); routeur.aller('/priere/seance'); } }
      : libre ? { label: `Amen, arrêter · ${dureeChrono(secondesChrono())}`, onclick: () => { amenLibre(); routeur.aller('/priere/chrono'); } }
        : etat === 'cours' ? { label: `Amen, arrêter · ${dureeChrono(secondesChrono())}`, onclick: () => { arreterChrono(); ui.fin = true; } }
          : null);
  const suivis = $derived(objectifs().filter((o) => o.cible).slice(0, 2));
  let bulletin = $state<string | null>(null);
</script>

<Coque titre="Aujourd’hui" titreCache surtitre={jourEnLettres(jour)} {action} {secondaire} onglets={onglets('aujourdhui')}>
  <MonTemps />

  {#if suivis.length}<div class="bloc"><Objectifs liste={suivis} /></div>
  {:else}<a class="carte rangee bloc" href="/priere/projets"><span class="corps"><span class="petit">Objectif</span><strong>Fixe-toi un temps de prière</strong></span><span aria-hidden="true">›</span></a>{/if}

  <div class="section"><h2 class="rubrique">Mes bulletins</h2>{#if bulletins().length}<a class="lien" href="/priere/bulletins">Tous</a>{/if}</div>
  {#if bulletins().length}<CartesBulletins />
  {:else}
    <button type="button" class="carte rangee" onclick={() => (bulletin = 'nouveau')}>
      <span class="plus" aria-hidden="true">+</span>
      <span class="corps"><strong>Ajouter un bulletin</strong><span class="petit">Colle une liste, coche sujet après sujet.</span></span>
    </button>
  {/if}

  {#if dite}
    <button type="button" class="carte rangee bloc" aria-pressed={!!dite.obei} onclick={() => ecrireSeance({ ...dite, obei: dite.obei ? undefined : jour })}>
      <span class="coche" aria-hidden="true">{dite.obei ? '✓' : ''}</span>
      <span class="corps">
        <span class="petit">{dite.obeir ? hier : hier.replace('tu as dit', 'tu as entendu')}</span>
        <span class="dit sf">{dite.obeir || dite.entendu}</span>
        {#if dite.obeir && dite.entendu}<span class="petit">Entendu : {dite.entendu}</span>{/if}
      </span>
    </button>
  {/if}

  <FeuilleBulletin id={bulletin} fermer={() => (bulletin = null)} fait={(id) => routeur.aller(`/priere/bulletin/${id}`)} />
</Coque>

<style>
  .section { display: flex; justify-content: space-between; align-items: center; flex: none; min-height: 44px; margin-top: 6px; }
  .section h2 { margin: 0; font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; }
  .section .lien { color: var(--gris); font-size: 14px; text-decoration: none; }
  .plus { width: 38px; height: 38px; flex: none; border-radius: 19px; border: 1px solid var(--encre); display: flex; align-items: center; justify-content: center; font-size: 22px; }
  .bloc { margin-top: 8px; }
  .corps { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  strong { font-size: 15px; font-weight: 600; overflow-wrap: anywhere; }
  .dit { font-size: 19px; overflow-wrap: anywhere; }
  .coche { width: 34px; height: 34px; flex: none; border-radius: 17px; border: 1px solid var(--moyen); display: flex; align-items: center; justify-content: center; }
  [aria-pressed='true'] .coche { background: var(--encre); border-color: var(--encre); color: var(--papier); }
</style>
