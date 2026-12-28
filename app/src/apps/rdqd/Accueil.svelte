<script lang="ts">
  // Aujourd'hui : la Bible ouverte là où j'en suis, ma semaine, ce que je dois obéir, mes projets (spec §21).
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
  import VoletProjet from './VoletProjet.svelte';
  import { onglets } from './onglets.ts';
  import { enCours, joursFaits, projets, rencontres, secondesDuJour, versionChoisie } from './etat.svelte.ts';
  import { apres, chrono, proposer, semaine } from './suite.ts';
  import { nbPoints, titreRefs, ETAPES, type Lieu } from './modele.ts';
  import { heure } from './texte.ts';
  import { jourLong, jourMois } from './dates.ts';
  import { dureeLisible, hm, suivis } from './vue.ts';

  const auj = $derived(aujourdhui());
  const tout = $derived(rencontres());
  const mesProjets = $derived(projets());
  const enChemin = $derived(suivis(mesProjets, tout, auj).enCours);
  const b = $derived(enCours.b);
  const duJour = $derived(tout.filter((r) => r.jour === auj).sort((x, y) => (x.debut ?? 0) - (y.debut ?? 0)));
  const fait = $derived(!b && (duJour.length > 0 || secondesDuJour(auj) > 0));
  const faits = $derived(joursFaits(tout));
  const jours = $derived(semaine(auj, faits));
  const dernier = $derived([...tout].sort((x, y) => (y.jour + String(y.debut ?? 0).padStart(4, '0')).localeCompare(x.jour + String(x.debut ?? 0).padStart(4, '0')))[0]);
  const manque = $derived(!!dernier && dernier.jour < ajouterJours(auj, -2) && !faits.has(ajouterJours(auj, -1)));
  const maintenant = $derived(utcVersLocal(horloge.maintenant, fuseau()).minutes);

  const proposition = $derived(proposer(tout, mesProjets));
  let choisi = $state<Lieu | null>(null);
  let voletPassage = $state(false);
  let voletProjet = $state(false);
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
  function commencer(dixMinutes = false) {
    // Un passage choisi dans un autre livre ne compte pas pour le projet « livre ».
    const projet = proposition.projet && (proposition.projet.genre === 'theme' || proposition.projet.livre === lieu.l) ? proposition.projet.id : null;
    enCours.demarrer({ lieu, projet, objectif: dixMinutes ? 10 : null, etape: dixMinutes ? 1 : 0 });
    routeur.aller('/rdqd/rencontre');
  }
  const ouvrirLivre = () => (b ? routeur.aller('/rdqd/rencontre') : commencer());

  const action = $derived(
    b ? { label: 'Reprendre la rencontre', onclick: () => routeur.aller('/rdqd/rencontre') }
    : fait && duJour.length ? { label: 'Relire ma page', onclick: () => routeur.aller(`/rdqd/page/${duJour[duJour.length - 1].id}`) }
    : { label: fait ? 'Une autre rencontre' : 'Commencer', onclick: () => commencer() }
  );
  const court = $derived(!b && !fait ? { label: '10 min', onclick: () => commencer(true) } : null);
  const titre = $derived(b ? 'Reprends' : fait ? 'C’est fait' : manque ? 'On reprend' : dernier ? 'Reprends ici' : 'Rencontre Dieu');

  // Les pas décidés dans une rencontre et attendus aujourd'hui.
  const liste = $derived(obeissancesDuJour(auj));
  const pas = $derived(tout.filter((r) => r.pasJour === auj && r.pas).map((r) => ({ r, o: liste.find((o) => o.id === r.obeissance) })).filter((x) => x.o));

  let confirmeAbandon = $state(false);
  function terminerMaintenant() {
    const fin = enCours.terminer();
    if (fin) routeur.aller(`/rdqd/page/${fin.rencontre.id}?amen=1`);
  }
  const debutEnCours = $derived(b ? utcVersLocal(b.debut, fuseau()) : null);
  const total = $derived(duJour.reduce((s, r) => s + r.secondes, 0) || secondesDuJour(auj));
</script>

<Coque {titre} surtitre={`${jourLong(auj)} · ${hm(maintenant)}`} {action} secondaire={court} onglets={onglets('jour')}>
  <span class="rdqd-cote" hidden></span>
  {#if b && debutEnCours}
    <section class="r-carte etat">
      <p class="grand">{ETAPES[b.etape]} · {chrono((horloge.maintenant - b.debut) / 1000)}</p>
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
    {#if fait}
      <section class="r-carte etat">
        <p class="grand">{dureeLisible(total)} avec Dieu{duJour.length ? `, ${titreRefs(duJour.flatMap((r) => r.blocs)) || 'page libre'}` : ''}</p>
        <p class="discret">La prochaine fois : {LIVRES[lieu.l].nom} {lieu.c}{lieu.v > 1 ? `, verset ${lieu.v}` : ''}</p>
        {#if duJour.length}<div class="liens"><button type="button" class="lien" onclick={() => commencer()}>Une autre rencontre</button></div>{/if}
      </section>
    {/if}
    <BibleOuverte livre={nomLivre(lieu.l, version)} chapitre={lieu.c} verset={lieu.v} versets={textes[`${version}.${lieu.l}.${lieu.c}`] ?? []} marque={(n) => marqueDe(surlignes, lieu.l, version, lieu.c, n)} onclick={ouvrirLivre} />
    <p class="changer">
      {#if proposition.projet && !fait}<span class="discret">Projet : {proposition.projet.nom}</span>{/if}
      <button type="button" onclick={() => (voletPassage = true)}>Changer de passage ›</button>
    </p>
  {/if}

  <ul class="semaine" aria-label="Cette semaine">
    {#each jours as j (j.jour)}
      <li class:fait={j.fait} class:auj={j.aujourdhui} aria-label={`${jourLong(j.jour)} : ${j.fait ? 'rencontre faite' : 'pas de rencontre'}`}>
        <small>{j.lettre}</small><span aria-hidden="true">{j.fait ? '✓' : Number(j.jour.slice(8))}</span>
      </li>
    {/each}
  </ul>

  {#each pas as { r, o } (r.id)}
    {#if o}
      <button type="button" class="r-carte pas" aria-pressed={estFait(o.etat)} onclick={() => changerEtat(auj, o.id, estFait(o.etat) ? 'afaire' : 'fait')}>
        <span class="case" aria-hidden="true">{estFait(o.etat) ? '✓' : ''}</span>
        <span class="pt"><small>À obéir aujourd’hui</small><span class:barre={estFait(o.etat)}>{o.texte}</span></span>
      </button>
    {/if}
  {/each}

  <div class="projets" aria-label="Mes projets">
    {#each enChemin as { p, a } (p.id)}
      <a class="r-carte projet" href={`/rdqd/projet/${p.id}`}>
        <span class="nom">{p.nom}</span>
        <small>{p.suspendu ? 'En pause' : `${a.faits} sur ${a.total}`}</small>
        <span class="segments" class:serre={a.total > 12} aria-hidden="true">{#each { length: Math.min(a.total, 40) } as _, i (i)}<i class:plein={i < Math.round((a.faits / a.total) * Math.min(a.total, 40))}></i>{/each}</span>
      </a>
    {/each}
    <button type="button" class="plus" class:seul={!enChemin.length} aria-label="Nouveau projet" onclick={() => (voletProjet = true)}>
      <b aria-hidden="true">+</b>{#if !enChemin.length}<span>Un livre ou un thème, à ton rythme</span>{/if}
    </button>
  </div>
  <VoletPassage ouvert={voletPassage} depart={lieu} {version} onfermer={() => (voletPassage = false)} onchoisir={(x) => { choisi = x; voletPassage = false; }} />
  <VoletProjet ouvert={voletProjet} onfermer={() => (voletProjet = false)} />
</Coque>

<style>
  .etat { padding: 16px 18px; margin-bottom: 18px; }
  .grand { font-family: var(--serif); font-size: 23px; line-height: 1.3; margin-bottom: 4px; }
  .liens { display: flex; flex-wrap: wrap; column-gap: 22px; margin-top: 4px; }
  .liens .lien { min-height: 44px; }
  .rouge { color: var(--rouge); }
  .changer { display: flex; flex-direction: column; align-items: center; margin: 16px 0 0; }
  .changer button { min-height: 44px; background: none; border: 0; font-size: 14px; color: var(--gris); }
  .semaine { display: flex; justify-content: space-between; list-style: none; padding: 0 6px; margin: 8px 0 18px; }
  .semaine li { display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .semaine small { font-size: 11px; color: var(--gris); }
  .semaine span { width: 32px; height: 32px; box-sizing: border-box; border-radius: 16px; border: 1px solid var(--trait); display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; color: var(--gris); }
  .semaine li.auj span { border: 2px solid var(--encre); color: var(--encre); }
  .semaine li.fait span { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .pas { display: flex; align-items: center; gap: 14px; width: 100%; padding: 12px 16px; margin-bottom: 10px; text-align: left; }
  .case { flex: none; width: 28px; height: 28px; box-sizing: border-box; border-radius: 14px; border: 2px solid var(--gris); display: flex; align-items: center; justify-content: center; font-weight: 700; }
  .pas[aria-pressed='true'] .case { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .pt { display: flex; flex-direction: column; gap: 2px; min-width: 0; font-size: 16px; font-weight: 600; overflow-wrap: anywhere; }
  .pt small { font-size: 12px; font-weight: 400; color: var(--gris); }
  .barre { text-decoration: line-through; color: var(--gris); }
  .projets { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; }
  .projet { flex: 1 0 140px; min-width: 0; padding: 12px 14px; text-decoration: none; display: flex; flex-direction: column; }
  .nom { font-family: var(--serif); font-size: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .projet small { font-size: 12px; color: var(--gris); margin-top: 2px; }
  .segments { display: flex; gap: 3px; margin-top: 10px; }
  .segments.serre { gap: 1px; }
  .segments i { flex: 1; height: 5px; border-radius: 1px; background: var(--trait); }
  .segments i.plein { background: var(--encre); }
  .plus { flex: 0 0 56px; min-height: 80px; border: 1px dashed var(--moyen); border-radius: 16px; background: none; color: var(--encre); display: flex; align-items: center; justify-content: center; gap: 12px; }
  .plus b { font-size: 28px; font-weight: 400; }
  .plus.seul { flex: 1; min-height: 60px; }
  .plus span { font-size: 14px; color: var(--gris); }
</style>
