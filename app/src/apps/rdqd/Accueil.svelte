<script lang="ts">
  // Ce que je dois faire aujourd'hui : commencer ou reprendre la rencontre, à l'endroit où j'en suis (spec §21).
  import { routeur } from '../../routeur.svelte.ts';
  import { aujourdhui, fuseau, horloge } from '../../data/temps.svelte.ts';
  import { utcVersLocal, ajouterJours } from '@core/dates.ts';
  import { changerEtat, obeissancesDuJour } from '../../data/actions/obeissances.ts';
  import { chargerLivre } from '../../data/actions/bible.ts';
  import { LIVRES } from '@core/bible.ts';
  import { estFait } from '../../screens/fil/obeissances.ts';
  import Coque from '../commun/Coque.svelte';
  import VoletPassage from './VoletPassage.svelte';
  import VoletProjet from './VoletProjet.svelte';
  import { onglets } from './onglets.ts';
  import { enCours, joursFaits, projets, rencontres, secondesDuJour, versionChoisie } from './etat.svelte.ts';
  import { apres, avancee, chrono, proposer, semaine } from './suite.ts';
  import { nbPoints, titreRefs, ETAPES, type Lieu } from './modele.ts';
  import { duree, heure } from './texte.ts';
  import { jourLong, jourMois } from './dates.ts';

  const auj = $derived(aujourdhui());
  const tout = $derived(rencontres());
  const mesProjets = $derived(projets().sort((a, b) => Number(a.suspendu) - Number(b.suspendu) || a.cree.localeCompare(b.cree)));
  const b = $derived(enCours.b);
  const duJour = $derived(tout.filter((r) => r.jour === auj).sort((x, y) => (x.debut ?? 0) - (y.debut ?? 0)));
  const fait = $derived(!b && (duJour.length > 0 || secondesDuJour(auj) > 0));
  const faits = $derived(joursFaits(tout));
  const jours = $derived(semaine(auj, faits));
  const dernier = $derived([...tout].sort((x, y) => (y.jour + String(y.debut ?? 0).padStart(4, '0')).localeCompare(x.jour + String(x.debut ?? 0).padStart(4, '0')))[0]);
  const manque = $derived(!!dernier && dernier.jour < ajouterJours(auj, -2) && !faits.has(ajouterJours(auj, -1)));

  const proposition = $derived(proposer(tout, mesProjets));
  let choisi = $state<Lieu | null>(null);
  let voletPassage = $state(false);
  let voletProjet = $state(false);
  // La position calculée peut dépasser la fin d'un chapitre (texte collé) : on passe alors au suivant.
  let nbVersets = $state<Record<string, number>>({});
  const brut = $derived(choisi ?? proposition.lieu);
  $effect(() => {
    const { l, c } = brut, version = versionChoisie(), k = `${l}.${c}`;
    if (!nbVersets[k]) void chargerLivre(version, l).then((t) => { nbVersets = { ...nbVersets, [k]: t[c - 1]?.length ?? 0 }; }).catch(() => {});
  });
  const lieu = $derived.by(() => { const n = nbVersets[`${brut.l}.${brut.c}`]; return n && brut.v > n ? apres({ l: brut.l, c: brut.c, a: n, nb: n }) : brut; });

  function commencer(dixMinutes = false) {
    // Un passage choisi dans un autre livre ne compte pas pour le projet « livre ».
    const projet = proposition.projet && (proposition.projet.genre === 'theme' || proposition.projet.livre === lieu.l) ? proposition.projet.id : null;
    enCours.demarrer({ lieu, projet, objectif: dixMinutes ? 10 : null, etape: dixMinutes ? 1 : 0 });
    routeur.aller('/rdqd/rencontre');
  }

  const action = $derived(
    b ? { label: 'Reprendre la rencontre', onclick: () => routeur.aller('/rdqd/rencontre') }
    : fait && duJour.length ? { label: 'Relire ma page', onclick: () => routeur.aller(`/rdqd/page/${duJour[duJour.length - 1].id}`) }
    : { label: fait ? 'Une autre rencontre' : 'Commencer', onclick: () => commencer() }
  );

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

<Coque titre={b ? 'Reprends.' : fait ? 'C’est fait.' : manque ? 'On reprend.' : 'Rencontre Dieu.'} surtitre={jourLong(auj)} {action} onglets={onglets('jour')}>
  {#if b && debutEnCours}
    <section class="bloc">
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
    <section class="bloc">
      {#if fait}
        <p class="grand">{duree(total)} avec Dieu{duJour.length ? `, ${titreRefs(duJour.flatMap((r) => r.blocs)) || 'page libre'}` : ''}</p>
        <p class="discret">La prochaine fois : {LIVRES[lieu.l].nom} {lieu.c}{lieu.v > 1 ? `, verset ${lieu.v}` : ''}</p>
        {#if duJour.length}<div class="liens"><button type="button" class="lien" onclick={() => commencer()}>Une autre rencontre</button></div>{/if}
      {:else}
        <p class="rubrique">{proposition.projet ? `Projet : ${proposition.projet.nom}` : 'Là où tu en es'}</p>
        <p class="passage">{LIVRES[lieu.l].nom} {lieu.c}</p>
        <p class="discret">{lieu.v > 1 ? `À partir du verset ${lieu.v}` : 'Depuis le début du chapitre'}</p>
        <div class="liens">
          <button type="button" class="lien" onclick={() => commencer(true)}>Seulement 10 minutes ?</button>
          <button type="button" class="lien gris" onclick={() => (voletPassage = true)}>Changer de passage</button>
        </div>
      {/if}
    </section>
  {/if}

  <ul class="semaine" aria-label="Cette semaine">
    {#each jours as j (j.jour)}
      <li class:fait={j.fait} class:auj={j.aujourdhui} class:futur={j.futur} aria-label={`${jourLong(j.jour)} : ${j.fait ? 'rencontre faite' : 'pas de rencontre'}`}><span></span>{j.lettre}</li>
    {/each}
  </ul>

  {#if pas.length}
    <section class="bloc filets">
      <p class="rubrique">À obéir aujourd’hui</p>
      {#each pas as { r, o } (r.id)}
        {#if o}
          <button type="button" class="rang pas" aria-pressed={estFait(o.etat)} onclick={() => changerEtat(auj, o.id, estFait(o.etat) ? 'afaire' : 'fait')}>
            <span class="case" aria-hidden="true">{estFait(o.etat) ? '✓' : ''}</span><span class="texte" class:barre={estFait(o.etat)}>{o.texte}</span>
          </button>
        {/if}
      {/each}
    </section>
  {/if}

  <section class="bloc filets">
    <div class="tete"><h2>Mes projets</h2><button type="button" class="lien" onclick={() => (voletProjet = true)}>Nouveau</button></div>
    {#each mesProjets as p (p.id)}
      {@const a = avancee(p, tout, auj)}
      <a class="rang" href={`/rdqd/projet/${p.id}`}>
        <span class="texte"><strong>{p.nom}</strong><small>{p.suspendu ? 'En pause' : p.genre === 'theme' ? `${a.faits} rencontre${a.faits > 1 ? 's' : ''} sur ${a.total}` : a.position ? `Tu en es à ${a.position.c}${a.position.v > 1 ? ':' + a.position.v : ''} · ${a.faits} chapitre${a.faits > 1 ? 's' : ''} sur ${a.total}` : 'Livre terminé'}</small>
          <span class="jauge" aria-hidden="true"><i style:width={`${Math.min(100, (a.faits / Math.max(1, a.total)) * 100)}%`}></i></span></span>
        <span aria-hidden="true">→</span>
      </a>
    {:else}
      <p class="discret vide">Un livre ou un thème, à ton rythme.</p>
    {/each}
  </section>

  {#if dernier}
    <section class="bloc filets">
      <h2>Mon cahier</h2>
      <a class="rang" href={`/rdqd/page/${dernier.id}`}>
        <span class="texte"><strong>{titreRefs(dernier.blocs) || 'Page libre'}</strong><small>{jourLong(dernier.jour)}</small>
          <small class="extrait">{dernier.blocs[0]?.points[0]?.t ?? dernier.libre}</small></span>
        <span aria-hidden="true">→</span>
      </a>
    </section>
  {/if}
  <VoletPassage ouvert={voletPassage} depart={lieu} version={versionChoisie()} onfermer={() => (voletPassage = false)} onchoisir={(x) => { choisi = x; voletPassage = false; }} />
  <VoletProjet ouvert={voletProjet} onfermer={() => (voletProjet = false)} />
</Coque>

<style>
  .bloc { margin-bottom: 26px; }
  .passage { font-family: var(--serif); font-size: 32px; line-height: 1.15; margin-top: 4px; }
  .grand { font-family: var(--serif); font-size: 23px; line-height: 1.3; margin-bottom: 4px; }
  .liens { display: flex; flex-wrap: wrap; column-gap: 22px; margin-top: 4px; }
  .liens .lien { min-height: 44px; }
  .rouge { color: var(--rouge); }
  .semaine { display: flex; justify-content: space-between; list-style: none; padding: 12px 0; margin: 0 0 26px; border-top: 1px solid var(--trait); border-bottom: 1px solid var(--trait); }
  .semaine li { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 12px; color: var(--gris); min-width: 32px; }
  .semaine span { width: 14px; height: 14px; border-radius: 50%; border: 1.5px solid var(--encre); box-sizing: border-box; }
  .semaine li.futur span { border-color: var(--trait); }
  .semaine li.fait span { background: var(--encre); }
  .semaine li.auj { color: var(--encre); font-weight: 700; }
  .semaine li.auj span { border-color: var(--rouge); border-width: 2.5px; }
  .semaine li.auj.fait span { background: var(--rouge); }
  h2 { font-size: 22px; }
  .tete { display: flex; justify-content: space-between; align-items: center; }
  .tete .lien { min-height: 44px; min-width: 44px; }
  .rang { text-decoration: none; color: var(--encre); }
  .texte { display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1; }
  .texte strong { font-weight: 600; font-size: 16px; }
  .texte small { font-size: 13px; color: var(--gris); }
  .extrait { display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .jauge { height: 2px; background: var(--trait); margin-top: 4px; }
  .jauge i { display: block; height: 2px; background: var(--encre); }
  .vide { padding: 4px 0; border: 0 !important; }
  .pas { justify-content: flex-start; color: var(--encre); }
  .case { flex: none; width: 26px; height: 26px; border: 1.5px solid var(--encre); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: 700; }
  .barre { text-decoration: line-through; color: var(--gris); }
</style>
