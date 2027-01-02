<script lang="ts">
  // Aujourd'hui : la journée, la Bible ouverte là où j'en suis, ce qui est fait par projet, le mois, puis ce que je dois obéir (spec §21).
  import { routeur } from '../../routeur.svelte.ts';
  import { aujourdhui, fuseau, horloge } from '../../data/temps.svelte.ts';
  import { utcVersLocal, ajouterJours } from '@core/dates.ts';
  import { changerEtat, obeissancesDuJour } from '../../data/actions/obeissances.ts';
  import { chargerLivre, nomLivre } from '../../data/actions/bible.ts';
  import { LIVRES } from '@core/bible.ts';
  import { estFait } from '../../screens/fil/obeissances.ts';
  import Coque from '../commun/Coque.svelte';
  import BibleOuverte from './BibleOuverte.svelte';
  import { etats, marqueDe, surveiller } from '../ma-bible/surlignages.ts';
  import VoletPassage from './VoletPassage.svelte';
  import MaJournee from './MaJournee.svelte';
  import ProjetsDuJour from './ProjetsDuJour.svelte';
  import Mois from './Mois.svelte';
  import { onglets } from './onglets.ts';
  import { enCours, joursFaits, projets, rencontres, secondesDuJour, versionChoisie } from './etat.svelte.ts';
  import { apres, chrono, proposer } from './suite.ts';
  import { nbPoints, type Lieu } from './modele.ts';
  import { ETAPES_LISTE } from './liste.ts';
  import { heure } from './texte.ts';
  import { jourLong, jourMois } from './dates.ts';

  const auj = $derived(aujourdhui());
  const tout = $derived(rencontres());
  const mesProjets = $derived(projets());
  const b = $derived(enCours.b);
  const duJour = $derived(tout.filter((r) => r.jour === auj).sort((x, y) => (x.debut ?? 0) - (y.debut ?? 0)));
  const fait = $derived(!b && (duJour.length > 0 || secondesDuJour(auj) > 0));
  const faits = $derived(joursFaits(tout));
  const dernier = $derived([...tout].sort((x, y) => (y.jour + String(y.debut ?? 0).padStart(4, '0')).localeCompare(x.jour + String(x.debut ?? 0).padStart(4, '0')))[0]);
  const manque = $derived(!!dernier && dernier.jour < ajouterJours(auj, -2) && !faits.has(ajouterJours(auj, -1)));

  const proposition = $derived(proposer(tout, mesProjets));
  let choisi = $state<Lieu | null>(null);
  let voletPassage = $state(false);
  // Le texte du chapitre proposé ; la position peut en dépasser la fin (texte collé) : on passe alors au suivant.
  let textes = $state<Record<string, string[]>>({});
  const brut = $derived(choisi ?? proposition.lieu);
  const version = $derived(versionChoisie());
  const lieu = $derived.by(() => { const n = textes[`${version}.${brut.l}.${brut.c}`]?.length; return n && brut.v > n ? apres({ l: brut.l, c: brut.c, a: n, nb: n }) : brut; });
  $effect(() => {
    for (const { l, c } of [brut, lieu]) {
      const v = version, k = `${v}.${l}.${c}`;
      if (!textes[k]) void chargerLivre(v, l).then((t) => { textes = { ...textes, [k]: t[c - 1] ?? [] }; }).catch(() => {});
    }
  });

  const surlignes = $derived((surveiller(), etats()));
  const pageDe = (r: { id: string; note?: string | null }) => (r.note ? `/rdqd/cahier?p=${r.note}` : `/rdqd/page/${r.id}`);
  function commencer() {
    // Un passage choisi dans un autre livre ne compte pas pour le projet « livre ».
    const projet = proposition.projet && (proposition.projet.genre === 'theme' || proposition.projet.livre === lieu.l) ? proposition.projet.id : null;
    enCours.demarrer({ lieu, projet });
    routeur.aller('/rdqd/rencontre');
  }
  const ouvrirLivre = () => (b ? routeur.aller('/rdqd/rencontre') : commencer());

  const action = $derived(
    b ? { label: 'Reprendre la rencontre', onclick: () => routeur.aller('/rdqd/rencontre') }
    : fait && duJour.length ? { label: 'Relire ma page', onclick: () => routeur.aller(pageDe(duJour[duJour.length - 1])) }
    : { label: fait ? 'Une autre rencontre' : 'Commencer', onclick: () => commencer() }
  );
  const titre = $derived(b ? 'Reprends' : fait ? 'C’est fait' : manque ? 'On reprend' : dernier ? 'Reprends ici' : 'Rencontre Dieu');

  // Les pas décidés dans une rencontre et attendus aujourd'hui.
  const liste = $derived(obeissancesDuJour(auj));
  const pas = $derived(tout.filter((r) => r.pasJour === auj && r.pas).map((r) => ({ r, o: liste.find((o) => o.id === r.obeissance) })).filter((x) => x.o));

  let confirmeAbandon = $state(false);
  function terminerMaintenant() {
    const fin = enCours.terminer();
    if (fin) routeur.aller(pageDe(fin.rencontre));
  }
  const debutEnCours = $derived(b ? utcVersLocal(b.debut, fuseau()) : null);
</script>

<Coque {titre} titreCache surtitre={jourLong(auj)} rubanDefile {action} onglets={onglets('jour')}>
  <span class="rdqd-cote" hidden></span>
  <!-- L'ordre demandé : la journée, ce qui est fait aujourd'hui par projet, le mois (spec §21). -->
  <MaJournee {manque} />

  {#if b && debutEnCours}
    <section class="r-carte etat">
      <p class="grand">{ETAPES_LISTE[b.etape].nom} · {chrono((horloge.maintenant - b.debut) / 1000)}</p>
      <p class="discret">Commencée {debutEnCours.jour === auj ? '' : `le ${jourMois(debutEnCours.jour)} `}à {heure(debutEnCours.minutes)} · {nbPoints(b.blocs)} point{nbPoints(b.blocs) > 1 ? 's' : ''}</p>
      <div class="liens">
        <button type="button" class="lien" onclick={terminerMaintenant}>Terminer maintenant</button>
        {#if confirmeAbandon}
          <button type="button" class="lien rouge" onclick={() => { enCours.abandonner(); confirmeAbandon = false; }}>Oui, abandonner sans rien garder</button>
        {:else}
          <button type="button" class="lien gris" onclick={() => (confirmeAbandon = true)}>Abandonner</button>
        {/if}
      </div>
    </section>
  {:else}
    <div class="bible">
      <BibleOuverte livre={nomLivre(lieu.l, version)} chapitre={lieu.c} verset={lieu.v} versets={textes[`${version}.${lieu.l}.${lieu.c}`] ?? []} marque={(n) => marqueDe(surlignes, lieu.l, version, lieu.c, n)} onclick={ouvrirLivre} />
    </div>
    <p class="changer">
      {#if fait}<span class="discret">La prochaine fois : {LIVRES[lieu.l].nom} {lieu.c}{lieu.v > 1 ? `, verset ${lieu.v}` : ''}</span>
      {:else if proposition.projet}<span class="discret">Projet : {proposition.projet.nom}</span>{/if}
      <span class="liens">
        {#if fait && duJour.length}<button type="button" onclick={() => commencer()}>Une autre rencontre</button>{/if}
        <button type="button" onclick={() => (voletPassage = true)}>Changer de passage ›</button>
      </span>
    </p>
  {/if}

  <ProjetsDuJour />
  <p class="mes-projets"><a href="/rdqd/projets">Mes projets ›</a></p>
  <Mois />

  {#if pas.length}
    <div class="obeir">
      {#each pas as { r, o } (r.id)}
        {#if o}
          <button type="button" class="r-carte pas" aria-pressed={estFait(o.etat)} onclick={() => changerEtat(auj, o.id, estFait(o.etat) ? 'afaire' : 'fait')}>
            <span class="case" aria-hidden="true">{estFait(o.etat) ? '✓' : ''}</span>
            <span class="pt"><small>À obéir aujourd’hui</small><span class:barre={estFait(o.etat)}>{o.texte}</span></span>
          </button>
        {/if}
      {/each}
    </div>
  {/if}
  <VoletPassage ouvert={voletPassage} depart={lieu} {version} onfermer={() => (voletPassage = false)} onchoisir={(x) => { choisi = x; voletPassage = false; }} />
</Coque>

<style>
  .mes-projets { margin: 4px 0 0; text-align: right; }
  .mes-projets a { display: inline-block; min-height: 40px; line-height: 40px; color: var(--encre); font-size: 14px; font-weight: 600; text-decoration: none; }
  .etat { flex: none; padding: 16px 18px; margin-top: 14px; }
  .grand { font-family: var(--serif); font-size: 23px; line-height: 1.3; margin-bottom: 4px; }
  .liens { display: flex; flex-wrap: wrap; justify-content: center; column-gap: 22px; }
  .etat .liens { justify-content: flex-start; margin-top: 4px; }
  .liens .lien, .changer button { min-height: 44px; }
  .rouge { color: var(--rouge); }
  .bible { margin-top: 14px; }
  .changer { display: flex; flex-direction: column; align-items: center; text-align: center; margin: 12px 0 0; }
  .changer button { background: none; border: 0; padding: 0; font-size: 14px; color: var(--gris); }
  .obeir { margin-top: 20px; }
  .pas { display: flex; align-items: center; gap: 14px; width: 100%; padding: 12px 16px; margin-bottom: 10px; text-align: left; }
  .case { flex: none; width: 28px; height: 28px; box-sizing: border-box; border-radius: 14px; border: 2px solid var(--gris); display: flex; align-items: center; justify-content: center; font-weight: 700; }
  .pas[aria-pressed='true'] .case { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .pt { display: flex; flex-direction: column; gap: 2px; min-width: 0; font-size: 16px; font-weight: 600; overflow-wrap: anywhere; }
  .pt small { font-size: 12px; font-weight: 400; color: var(--gris); }
  .barre { text-decoration: line-through; color: var(--gris); }
</style>
