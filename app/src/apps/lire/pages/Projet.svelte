<script lang="ts">
  // Un projet : le chemin des livres, le livre à lire maintenant, l'avance ou le retard.
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { ecartJours } from '@core/dates.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { ajouterSouhait, commencerSouhait, lecture, majProjet, reprendreLivre, retirerProjet, titreDe } from '../depot.ts';
  import { creneauActuel, creneaux, jourDit, type Creneau } from '../logique.ts';
  import { avancementObjectif, periodeDite } from '../avancement.ts';
  import { nomPeriode, nomUnite, objectifDe, objectifDit } from '../memoire.ts';
  import { seance } from '../seance.svelte.ts';
  import { choisirLivre } from '../choix.ts';
  import VoletCorriger from '../composants/VoletCorriger.svelte';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const auj = $derived(aujourdhui());
  const l = $derived(lecture());
  const projet = $derived(l.projets.find((p) => p.id === id));
  const finis = $derived(new Set(l.livres.filter((b) => b.statut === 'fini').map((b) => b.id)));
  const liste = $derived(projet ? creneaux(projet, (r) => finis.has(r), auj) : []);
  const actuel = $derived(creneauActuel(liste));
  const faits = $derived(liste.filter((c) => c.etat === 'fait').length);
  const retard = $derived(liste.filter((c) => c.etat === 'retard').length);
  const fin = $derived(liste.at(-1)?.fin ?? auj);
  const objectif = $derived(projet ? objectifDe(projet) : null);
  /** Objectif en pages ou en minutes : la période en cours remplace l'échéance. */
  const periode = $derived(projet ? avancementObjectif(projet, l.seances, auj) : null);

  const mois = (j: string) => new Intl.DateTimeFormat('fr-CA', { month: 'long', timeZone: 'UTC' }).format(new Date(`${j}T12:00:00Z`)).replace(/^./, (x) => x.toUpperCase());
  function detail(c: Creneau): string {
    const b = l.livres.find((x) => x.id === c.ref);
    if (c.etat === 'fait') return b?.finiLe ? `Lu le ${jourDit(b.finiLe, auj)}` : 'Lu';
    const ou = b && b.page ? `Page ${b.page}${b.total ? ` sur ${b.total}` : ''}` : periode ? 'À lire' : mois(c.debut);
    return c.etat === 'retard' ? `${ou} · en retard` : ou;
  }

  let choix = $state<number | null>(null);
  let ouvert = $state<string | null>(null);
  const livreOuvert = $derived(l.livres.find((b) => b.id === ouvert));
  let titre = $state(''), auteur = $state('');
  const pris = $derived(new Set(projet?.livres.filter(Boolean)));
  const candidats = $derived([...l.souhaits, ...l.livres].filter((b) => !pris.has(b.id)));
  function poser(i: number, ref: string | null) {
    if (!projet) return;
    majProjet(projet, { livres: projet.livres.map((r, k) => (k === i ? ref : r)) });
    choix = null; titre = ''; auteur = '';
  }
  function nouveau() {
    if (choix === null || !titre.trim()) return;
    poser(choix, ajouterSouhait({ titre, auteur, total: null, pourquoi: '' }, auj));
  }
  function lire() {
    if (!actuel) return;
    if (!actuel.ref) { choix = actuel.i; return; }
    if (seance.chrono !== 'repos') return routeur.aller('/lire/seance');
    const souhait = l.souhaits.find((b) => b.id === actuel.ref);
    const ref = souhait ? commencerSouhait(souhait) : actuel.ref;
    if (!ref) return;
    if (l.livres.find((b) => b.id === ref)?.statut === 'cote') reprendreLivre(ref);
    if (souhait) dire('Il entre au point CL');
    choisirLivre(ref);
    seance.demarrer(ref);
    routeur.aller('/lire/seance');
  }
  const action = $derived(!projet || !actuel ? null : { label: actuel.ref ? 'Lire ce livre' : `Choisir le livre ${actuel.i + 1}`, onclick: lire });
  let sur = $state(false);
  function retirer() {
    if (!sur) { sur = true; return; }
    retirerProjet(id);
    routeur.aller('/lire', true);
  }
</script>

<Coque titre={projet?.titre ?? 'Introuvable.'} retour="/lire" {action} onglets={onglets('lectures')} ruban={false}>
  {#if (projet?.titre.length ?? 0) > 16}<span class="titre-long" hidden></span>{/if}
  {#if projet}
    <p class="discret sous">{faits} sur {projet.livres.length} · {periode ? objectifDit(projet) : `${auj > fin && actuel ? 'terme le' : 'avant le'} ${jourDit(fin, auj)}`}{projet.but ? ` · ${projet.but}` : ''}</p>
    <ol class="chemin">
      {#each liste as c (c.i)}
        <li class={c.etat} class:ici={c.i === actuel?.i} class:decale={c.i % 2 === 1}>
          <span class="noeud" aria-hidden="true">{c.etat === 'fait' ? '✓' : ''}</span>
          <button type="button" class="livre" class:vide={!c.ref} onclick={() => (choix = c.i)} aria-label="Livre {c.i + 1} : {c.ref ? titreDe(l, c.ref) : 'à choisir'}">
            <span class="nom">{c.ref ? titreDe(l, c.ref) : 'Choisir un livre'}</span>
            <span class="quand">{c.ref ? detail(c) : periode ? 'À choisir' : mois(c.debut)}</span>
          </button>
        </li>
      {/each}
    </ol>
    <div class="l-trio">
      {#if periode && objectif}
        <div><b>{periode.fait}</b><small>{nomUnite(objectif.unite, periode.fait)} {periodeDite(projet)}</small></div>
        <div><b>{periode.cible}</b><small>objectif</small></div>
        <div><b>{periode.fait >= periode.cible ? '✓' : periode.cible - periode.fait}</b><small>{periode.fait >= periode.cible ? 'atteint' : 'restent'}</small></div>
      {:else if objectif}
        <div><b>{Math.max(0, ecartJours(auj, fin) + 1)}</b><small>jours</small></div>
        {#if objectif.nombre === 1 && objectif.periode === 'semaine'}<div><b>{objectif.tous * 7}</b><small>jours / livre</small></div>
        {:else}<div><b>{objectif.nombre}</b><small>{nomUnite('livres', objectif.nombre)} / {objectif.tous > 1 ? `${objectif.tous} ` : ''}{nomPeriode(objectif.periode, objectif.tous)}</small></div>{/if}
        <div><b class:tu-es-ici={retard > 0}>{retard || '✓'}</b><small>{retard ? 'en retard' : 'à l’heure'}</small></div>
      {/if}
    </div>
    <button type="button" class="lien gris" onclick={retirer}>{sur ? 'Toucher encore pour supprimer le projet' : 'Supprimer le projet'}</button>
  {/if}

  {#if livreOuvert}{#key livreOuvert.id}<VoletCorriger livre={livreOuvert} onfermer={() => (ouvert = null)} />{/key}{/if}

  <Volet ouvert={choix !== null} onfermer={() => (choix = null)} label="Choisir le livre">
    {#if choix !== null && projet}
      {@const ref = projet.livres[choix]}
      <h2>Livre {choix + 1}</h2>
      {#if ref && l.livres.some((b) => b.id === ref)}<button type="button" class="lien" onclick={() => { ouvert = ref; choix = null; }}>Ma page dans {titreDe(l, ref)}</button>{/if}
      <div class="champs">
        <label>Un nouveau titre <input class="champ" bind:value={titre} placeholder="Titre" /></label>
        {#if titre.trim()}
          <label>Auteur <input class="champ" bind:value={auteur} placeholder="Facultatif" /></label>
          <button type="button" class="l-valider" onclick={nouveau}>Mettre ce livre</button>
        {/if}
      </div>
      {#if ref}<button type="button" class="lien" onclick={() => poser(choix!, null)}>Vider cette place</button>{/if}
      {#if candidats.length}
        <p class="rubrique">De mes livres</p>
        <div class="filets">
          {#each candidats as b (b.id)}
            <button type="button" class="rang" onclick={() => poser(choix!, b.id)}><span class="gauche"><span>{b.titre}</span><span class="discret">{b.auteur}{finis.has(b.id) ? ' · déjà lu' : ''}</span></span></button>
          {/each}
        </div>
      {/if}
    {/if}
  </Volet>
</Coque>

<style>
  .sous { margin: -12px 0 18px; }
  .chemin { list-style: none; margin: 0 0 20px; padding: 0; }
  li { position: relative; display: flex; align-items: center; gap: 18px; padding: 8px 0; }
  li:not(:last-child)::after { content: ''; position: absolute; left: 14px; top: calc(50% + 16px); height: calc(100% - 30px); width: 2px; background: var(--trait); }
  li.fait:not(:last-child)::after { background: var(--encre); }
  .noeud { flex: none; width: 30px; height: 30px; box-sizing: border-box; border-radius: 50%; border: 2px solid var(--milieu); display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; }
  .fait .noeud { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .ici .noeud { background: var(--rouge); border-color: var(--rouge); }
  .livre { flex: 1; min-width: 0; min-height: 70px; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: 4px; margin-right: 18px; padding: 10px 40px 10px 16px; border-radius: 6px 12px 12px 6px; border: 1px solid var(--milieu); background: repeating-linear-gradient(var(--milieu) 0 1px, transparent 1px 9px) right top / 24px 100% no-repeat, var(--carte-papier); color: var(--gris); text-align: left; }
  .decale .livre { margin: 0 0 0 18px; }
  .fait .livre { background-color: var(--encre); color: var(--papier); }
  .ici .livre { border: 2px solid var(--encre); background-color: var(--trait); color: var(--encre); }
  .livre.vide { background: none; border-style: dashed; }
  .nom { font-family: var(--serif); font-size: 19px; line-height: 1.2; overflow-wrap: anywhere; }
  .quand { font-size: 12px; }
</style>
