<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import Ciel from '../composants/Ciel.svelte';
  import MonTemps from '../composants/MonTemps.svelte';
  import Objectifs from '../composants/Objectifs.svelte';
  import CartesBulletins from '../composants/CartesBulletins.svelte';
  import FeuilleBulletin from '../composants/FeuilleBulletin.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { amenLibre, lancerChrono } from '../chrono.svelte.ts';
  import { objectifs } from '../objectifs-ll.svelte.ts';
  import { arreterChrono, bulletins, choixThemes, ecrireSeance, etatChrono, personnes, psaumes, reglages, seances, secondesChrono, sujets } from '../magasin.svelte.ts';
  import { graces } from '../annee.ts';
  import { dureesSans } from '../themes.ts';
  import { aObeir, attendu, duree, dureeChrono, file, motCourt } from '../logique.ts';
  import { MOMENTS, NOMS_MOMENTS } from '../modele.ts';
  import { amen, jourCourt, jourEnLettres, prier, ui } from '../etat.svelte.ts';
  import { onglets } from '../onglets.ts';

  const jour = $derived(aujourdhui());
  const n = $derived(graces(psaumes(), jour.slice(0, 4)));
  // Un thème retiré sort aussi de la prière guidée.
  const retires = $derived(choixThemes().retires);
  const durees = $derived(dureesSans(reglages().durees, retires));
  const moments = $derived(MOMENTS.filter((m) => !retires.includes(m)));
  const minutes = $derived(Math.round(MOMENTS.reduce((t, m) => t + durees[m], 0) / 60));
  const attente = $derived(file(sujets(), personnes()).filter((p) => attendu(p, jour)));
  const porte = $derived(file(sujets(), personnes()).length);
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

<Coque titre="Rends grâce." surtitre={jourEnLettres(jour)} {action} {secondaire} onglets={onglets('aujourdhui')}>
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

  {#if minutes > 0}
  <section class="carte priere-du-jour" aria-label="Ta prière">
    <div class="tete"><h2 class="sf">Ta prière · {minutes} min</h2><a class="lien" href="/priere/reglages">Régler</a></div>
    <div class="moments">
      {#each moments as m (m)}
        <button type="button" style:flex-grow={Math.max(1, Math.round(durees[m] / 60))} aria-label={`${NOMS_MOMENTS[m]} seul`} onclick={() => (libre ? lancerChrono(m) : prier(m))}>
          <i class:sans={!durees[m]}></i><span>{NOMS_MOMENTS[m]}</span><small>{Math.round(durees[m] / 60)} min</small>
        </button>
      {/each}
    </div>
    {#if !ui.priere && !libre}<button type="button" class="second guidee" onclick={() => prier()}>Prier · {minutes} min</button>{/if}
  </section>
  {/if}

  <a class="carte rangee bloc" href="/priere/sujets">
    {#if attente.length}
      <span class="ronds" aria-hidden="true">{#each attente.slice(0, 3) as p (p.id)}<b>{motCourt(p).charAt(0).toUpperCase()}</b>{/each}</span>
      <span class="corps"><span class="petit">À porter aujourd’hui</span><strong>{attente.slice(0, 3).map(motCourt).join(', ')}{attente.length > 3 ? ` +${attente.length - 3}` : ''}</strong></span>
    {:else}
      <span class="corps"><span class="petit">À porter aujourd’hui</span><strong>{porte ? 'Tu as tout porté.' : 'Qui veux-tu porter devant Lui ?'}</strong></span>
    {/if}
    <span aria-hidden="true">›</span>
  </a>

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

  <a class="vers" href="/priere/cahier" aria-label={`${n} grâces en ${jour.slice(0, 4)}. Ouvrir le cahier`}>
    <Ciel {n} fantome={140} rouge etiquette="Ton ciel de grâces" centre={String(n)} sous={`grâce${n > 1 ? 's' : ''} en ${jour.slice(0, 4)}`} />
  </a>

  <div class="liens pousse">
    <a class="lien fort" href="/priere/grace">+ Une grâce</a>
    <a class="lien discret" href="/priere/difficile">Je n’ai pas envie</a>
  </div>
  <FeuilleBulletin id={bulletin} fermer={() => (bulletin = null)} fait={(id) => routeur.aller(`/priere/bulletin/${id}`)} />
</Coque>

<style>
  .vers { display: block; color: var(--encre); text-decoration: none; margin-top: 14px; }
  .section { display: flex; justify-content: space-between; align-items: center; flex: none; min-height: 44px; margin-top: 6px; }
  .section h2 { margin: 0; font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; }
  .section .lien { color: var(--gris); font-size: 14px; text-decoration: none; }
  .plus { width: 38px; height: 38px; flex: none; border-radius: 19px; border: 1px solid var(--encre); display: flex; align-items: center; justify-content: center; font-size: 22px; }
  .priere-du-jour { margin-top: 14px; padding: 10px 16px 8px; }
  .guidee { margin: 4px 0 6px; min-height: 46px !important; }
  .tete { display: flex; justify-content: space-between; align-items: center; }
  h2 { margin: 0; font-size: 21px; font-weight: 500; }
  .tete .lien { color: var(--gris); font-size: 14px; text-decoration: none; }
  .moments { display: flex; gap: 4px; }
  .moments button { flex-basis: auto; min-width: 0; padding: 4px 0 6px; background: none; border: 0; text-align: left; color: var(--encre); }
  i { display: block; height: 6px; border-radius: 3px; background: var(--encre); }
  i.sans { background: var(--trait); }
  .moments span, .moments small { display: block; font-size: 11px; margin-top: 6px; white-space: nowrap; }
  .moments small { margin-top: 0; color: var(--gris); }
  .bloc { margin-top: 8px; }
  .corps { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  strong { font-size: 15px; font-weight: 600; overflow-wrap: anywhere; }
  .dit { font-size: 19px; overflow-wrap: anywhere; }
  .ronds { display: flex; }
  .ronds b { width: 38px; height: 38px; border-radius: 19px; display: flex; align-items: center; justify-content: center; background: var(--cadre); border: 2px solid var(--carte-papier); font-family: var(--serif); font-weight: 500; font-size: 18px; }
  .ronds b + b { margin-left: -10px; }
  .coche { width: 34px; height: 34px; flex: none; border-radius: 17px; border: 1px solid var(--moyen); display: flex; align-items: center; justify-content: center; }
  [aria-pressed='true'] .coche { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .liens { display: flex; justify-content: space-between; padding-top: 12px; }
  .liens a { font-size: 14px; text-decoration: none; }
  .fort { font-weight: 600; color: var(--encre); }
</style>
