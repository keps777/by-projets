<script lang="ts">
  // Méditer dans le texte : un toucher choisit un verset, un second (ou le grand bouton) ouvre ses points (spec §21).
  import { LIVRES } from '@core/bible.ts';
  import { nouvelId } from '@core/ids.ts';
  import { VERSIONS, chargerLivre, nomLivre } from '../../data/actions/bible.ts';
  import VoletPassage from './VoletPassage.svelte';
  import TexteMarque from '../ma-bible/composants/TexteMarque.svelte';
  import { COULEURS, decolorer, etats, marqueDe, nomCouleur, nomsCouleurs, surlignerRefs, surveiller } from '../ma-bible/surlignages.ts';
  import { versDarby, type Ref } from '../ma-bible/noyau/numerotation.ts';
  import { enCours, retenirVersion } from './etat.svelte.ts';
  import { blocDuVerset, citer, refBloc, trier, type Bloc, type Brouillon, type Lieu } from './modele.ts';

  let { b, viser, ouvrir, choisi, onchoisir }: {
    b: Brouillon; viser: number; ouvrir: (bloc: string, verset: number) => void;
    choisi: number | null; onchoisir: (n: number) => void;
  } = $props();

  let chapitres = $state<string[][] | null>(null);
  let erreur = $state(false);
  let avant = $state(false);
  let volet = $state(false);
  let vise = false;

  const l = $derived(b.lecture.l), c = $derived(b.lecture.c), version = $derived(b.version);
  $effect(() => {
    const cle = [version, l] as const;
    erreur = false;
    let annule = false;
    void chargerLivre(cle[0], cle[1]).then((t) => { if (!annule) chapitres = t; }).catch(() => { if (!annule) erreur = true; });
    return () => { annule = true; };
  });

  const versets = $derived(chapitres?.[c - 1] ?? []);
  // On commence là où l'on en est, sauf si un passage plus haut est déjà noté.
  const debut = $derived(avant ? 1 : Math.min(b.lecture.v, ...b.blocs.filter((x) => x.l === l && x.c === c).map((x) => x.de), Math.max(1, versets.length)));
  type Ligne = { n: number; fin: number; bloc: Bloc | null };
  const lignes = $derived.by(() => {
    const sortie: Ligne[] = [];
    for (let n = debut; n <= versets.length; n++) {
      const x = blocDuVerset(b.blocs, l, c, n) ?? null;
      sortie.push({ n, fin: x ? x.a : n, bloc: x });
      if (x) n = x.a;
    }
    return sortie;
  });
  const ailleurs = $derived(trier(b.blocs).filter((x) => x.l !== l || x.c !== c));
  const estChoisi = (x: Ligne) => choisi != null && x.n <= choisi && choisi <= x.fin;

  // Les surlignages, les mêmes que dans l'app Bible (spec §38).
  const lus = $derived((surveiller(), etats()));
  const noms = $derived((surveiller(), nomsCouleurs()));
  const marque = (n: number) => marqueDe(lus, l, version, c, n);
  const couleurDe = (x: Ligne) => (Array.from({ length: x.fin - x.n + 1 }, (_, i) => marque(x.n + i).k).every((k, _, t) => k === t[0]) ? marque(x.n).k : null);
  function surligner(x: Ligne, k: string) {
    const refs: Ref[] = Array.from({ length: x.fin - x.n + 1 }, (_, i) => versDarby(version, l, c, x.n + i)).flat();
    if (couleurDe(x) === k) decolorer(l, refs); else surlignerRefs(l, refs, k);
  }

  // Au retour des points, on revient au verset qu'on méditait.
  $effect(() => {
    if (vise || !viser || !versets.length) return;
    vise = true;
    requestAnimationFrame(() => document.getElementById(`rdqd-v${viser}`)?.scrollIntoView({ block: 'center' }));
  });

  function nouveau(n: number) {
    const id = nouvelId();
    const bloc: Bloc = { id, l, c, de: n, a: n, cite: citer(versets, n, n), nb: versets.length, ...(version === 'kjv' ? { nom: nomLivre(l, version) } : {}), points: [] };
    enCours.changer({ blocs: [...b.blocs, bloc], saisie: { bloc: id, texte: '', genre: 'point' } });
    ouvrir(id, n);
  }
  function reprendre(x: Bloc) {
    enCours.changer({ saisie: { bloc: x.id, texte: '', genre: 'point' } });
    ouvrir(x.id, x.de);
  }
  /** Ouvre les points du verset choisi (appelé aussi par le grand bouton). */
  export function ecrire(): void {
    if (!choisi || !versets.length) return;
    const x = blocDuVerset(b.blocs, l, c, choisi);
    if (x) reprendre(x); else nouveau(choisi);
  }
  const toucher = (x: Ligne) => (estChoisi(x) ? ecrire() : onchoisir(x.n));
  function aller(x: Lieu) {
    avant = false; chapitres = x.l === l ? chapitres : null;
    enCours.changer({ lecture: x });
    requestAnimationFrame(() => document.querySelector('.defile')?.scrollTo({ top: 0 }));
  }
</script>

<div class="tete">
  <h1><button type="button" class="ref" aria-label={`Changer de passage : ${nomLivre(l, version)} ${c}`} onclick={() => (volet = true)}>{nomLivre(l, version)} {c}</button></h1>
  <button type="button" class="version" onclick={() => (volet = true)}>{VERSIONS.find((x) => x.id === version)?.court} ▾</button>
</div>

{#if ailleurs.length}
  <div class="ailleurs" aria-label="Déjà noté">
    {#each ailleurs as x (x.id)}<button type="button" class="puce" onclick={() => reprendre(x)}>{refBloc(x)} · {x.points.length}</button>{/each}
  </div>
{/if}

{#if erreur}
  <p class="discret">Le texte n’a pas pu être chargé. Ouvre-le une fois avec le réseau : il restera ensuite disponible hors ligne.</p>
{:else if !chapitres}
  <p class="discret" aria-busy="true">Chargement du texte…</p>
{:else}
  {#if !b.blocs.length && !choisi}<p class="discret aide">Touche un verset pour écrire ce que tu vois.</p>{/if}
  {#if debut > 1}<button type="button" class="lien gris" onclick={() => (avant = true)}>Voir les versets 1 à {debut - 1}</button>{/if}
  {#each lignes as x (x.n)}
    {@const pris = estChoisi(x)}
    {@const n = x.bloc?.points.filter((p) => p.t.trim()).length ?? 0}
    <button type="button" class="verset" class:pris class:apres={choisi != null && x.n > choisi} class:note={!!x.bloc} id={`rdqd-v${x.n}`}
      aria-pressed={pris} aria-label={x.bloc ? `${refBloc(x.bloc)}, ${n} point${n > 1 ? 's' : ''}` : `Verset ${x.n}`} onclick={() => toucher(x)}>
      <span class="boite">
        {#each versets.slice(x.n - 1, x.fin) as t, i (i)}{@const m = marque(x.n + i)}<sup>{x.n + i}</sup><TexteMarque texte={t} k={m.k} mots={m.mots} ailleurs={m.ailleurs} />{' '}{/each}
        {#if n}<span class="badge">{n}</span>{/if}
      </span>
    </button>
    {#if pris}
      <div class="teintes" role="group" aria-label="Surligner">
        {#each COULEURS as t (t.id)}<button type="button" class="teinte" style:--s={t.hex} aria-label={`Surligner en ${nomCouleur(t.id, noms).toLowerCase()}`} aria-pressed={couleurDe(x) === t.id} onclick={() => surligner(x, t.id)}></button>{/each}
      </div>
    {/if}
  {/each}
  <div class="suite">
    {#if c > 1}<button type="button" class="lien gris" onclick={() => aller({ l, c: c - 1, v: 1 })}>← Chapitre {c - 1}</button>{:else}<span></span>{/if}
    {#if c < LIVRES[l].chapitres}<button type="button" class="lien" onclick={() => aller({ l, c: c + 1, v: 1 })}>Chapitre {c + 1} →</button>{/if}
  </div>
{/if}

<VoletPassage ouvert={volet} depart={b.lecture} {version} onfermer={() => (volet = false)}
  onchoisir={(x) => { volet = false; aller(x); }} onversion={(v) => { retenirVersion(v); chapitres = null; enCours.changer({ version: v }); volet = false; }} />

<style>
  .tete { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 18px 0 8px; }
  h1 { min-width: 0; }
  .ref { min-height: 44px; background: none; border: 0; padding: 0; font: inherit; font-size: 40px; color: var(--encre); text-align: left; }
  .version { flex: none; min-height: 44px; background: none; border: 0; padding: 0; font-size: 11px; font-weight: 600; letter-spacing: 0.09em; color: var(--gris); }
  .ailleurs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
  .ailleurs .puce { min-height: 44px; }
  .aide { margin-bottom: 8px; }
  .verset { display: block; width: 100%; text-align: left; background: none; border: 0; padding: 7px 0; min-height: 44px; color: var(--encre); font-family: var(--serif); font-size: 20px; line-height: 1.5; }
  .verset.apres { color: var(--gris); }
  .boite { display: block; position: relative; }
  /* Le verset choisi : une page posée sur le texte, la marque rouge à gauche. */
  .verset.pris { position: relative; width: calc(100% + 20px); margin: 6px -10px 14px; padding: 16px 20px 16px 22px; border-radius: 16px; background: var(--page); color: var(--page-encre); font-size: 23px; line-height: 1.42; box-shadow: 0 8px 0 -3px var(--moyen); }
  .verset.pris::before { content: ''; position: absolute; left: -6px; top: 14px; bottom: 14px; width: 5px; border-radius: 3px; background: var(--rouge); }
  sup { font-family: var(--sans); font-size: 11px; font-weight: 700; color: var(--gris); margin-right: 5px; }
  .pris sup { color: var(--page-doux); }
  .badge { display: inline-flex; align-items: center; justify-content: center; min-width: 22px; height: 22px; border-radius: 11px; border: 1px solid var(--moyen); font-family: var(--sans); font-size: 12px; font-weight: 700; margin-left: 4px; vertical-align: 3px; }
  .suite { display: flex; justify-content: space-between; margin-top: 16px; }
  .teintes { display: flex; justify-content: center; gap: 14px; margin: -2px 0 12px; }
  .teinte { width: 44px; height: 44px; padding: 0; border-radius: 22px; border: 6px solid var(--papier); outline: 1px solid var(--trait); outline-offset: -5px; background: var(--s); }
  .teinte[aria-pressed='true'] { border-color: var(--encre); }
  .suite .lien, .lien.gris { min-height: 44px; }
</style>
