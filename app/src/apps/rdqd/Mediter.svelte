<script lang="ts">
  // Méditer dans le texte : un toucher sur un verset ouvre ses points (spec §21).
  import { LIVRES } from '@core/bible.ts';
  import { nouvelId } from '@core/ids.ts';
  import { VERSIONS, chargerLivre, nomLivre } from '../../data/actions/bible.ts';
  import VoletPassage from './VoletPassage.svelte';
  import { enCours, retenirVersion } from './etat.svelte.ts';
  import { blocDuVerset, changerPoint, citer, nomGenre, refBloc, trier, type Bloc, type Brouillon, type Lieu } from './modele.ts';

  let { b, viser, ouvrir }: { b: Brouillon; viser: number; ouvrir: (bloc: string, verset: number) => void } = $props();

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
  type Ligne = { n: number; bloc: Bloc | null };
  const lignes = $derived.by(() => {
    const sortie: Ligne[] = [];
    for (let n = debut; n <= versets.length; n++) {
      const x = blocDuVerset(b.blocs, l, c, n) ?? null;
      sortie.push({ n, bloc: x });
      if (x) n = x.a;
    }
    return sortie;
  });
  const ailleurs = $derived(trier(b.blocs).filter((x) => x.l !== l || x.c !== c));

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
  function aller(x: Lieu) {
    avant = false; chapitres = x.l === l ? chapitres : null;
    enCours.changer({ lecture: x });
    requestAnimationFrame(() => document.querySelector('.defile')?.scrollTo({ top: 0 }));
  }
</script>

<div class="tete">
  <button type="button" class="ref" aria-label="Changer de passage" onclick={() => (volet = true)}>{nomLivre(l, version)} {c} <span aria-hidden="true">▾</span></button>
  <span class="rubrique">{VERSIONS.find((x) => x.id === version)?.court}</span>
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
  {#if !b.blocs.length}<p class="discret aide">Touche un verset pour écrire ce que tu vois.</p>{/if}
  {#if debut > 1}<button type="button" class="lien gris" onclick={() => (avant = true)}>Voir les versets 1 à {debut - 1}</button>{/if}
  {#each lignes as { n, bloc } (n)}
    {#if bloc}
      <section class="note" id={`rdqd-v${n}`}>
        <button type="button" class="verset ecriture" aria-label={`Ouvrir ${refBloc(bloc)}`} onclick={() => reprendre(bloc)}>
          {#each versets.slice(bloc.de - 1, bloc.a) as t, i (i)}<sup>{bloc.de + i}</sup>{t}{' '}{/each}
        </button>
        <ol>
          {#each bloc.points as p, i (p.id)}
            <li>
              <span class="num">{i + 1}.</span>
              <button type="button" class="pt" onclick={() => reprendre(bloc)}>{#if p.g !== 'point'}<em>{nomGenre(p.g)} :</em>{' '}{/if}{p.t}</button>
              <button type="button" class="etoile" aria-label="Point clé" aria-pressed={p.cle} onclick={() => enCours.changer({ blocs: changerPoint(b.blocs, p.id, { cle: !p.cle }) })}>{p.cle ? '★' : '☆'}</button>
            </li>
          {/each}
        </ol>
        <button type="button" class="lien plus" onclick={() => reprendre(bloc)}>+ Ajouter un point</button>
      </section>
    {:else}
      <button type="button" class="verset ecriture" id={`rdqd-v${n}`} aria-label={`Verset ${n}`} onclick={() => nouveau(n)}><sup>{n}</sup>{versets[n - 1]}</button>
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
  .tete { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
  .ref { min-height: 44px; background: none; border: 0; padding: 0; font-family: var(--serif); font-size: 28px; color: var(--encre); text-align: left; }
  .ref span { font-size: 16px; color: var(--gris); }
  .ailleurs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
  .ailleurs .puce { min-height: 44px; }
  .aide { margin-bottom: 8px; }
  .verset { display: block; width: 100%; text-align: left; background: none; border: 0; padding: 8px 0; min-height: 44px; color: var(--encre); }
  sup { font-family: var(--sans); font-size: 11px; font-weight: 600; color: var(--gris); margin-right: 5px; }
  .note { border-top: 1px solid var(--encre); border-bottom: 1px solid var(--trait); margin: 8px 0; padding-bottom: 4px; }
  ol { list-style: none; margin: 0; padding: 0; }
  li { display: flex; align-items: flex-start; gap: 8px; border-top: 1px solid var(--trait); }
  .num { flex: none; min-width: 20px; padding-top: 11px; color: var(--gris); font-size: 14px; }
  .pt { flex: 1; min-width: 0; min-height: 44px; text-align: left; background: none; border: 0; padding: 10px 0; font-size: 16px; line-height: 1.45; color: var(--encre); white-space: pre-wrap; overflow-wrap: anywhere; }
  .pt em { font-style: normal; color: var(--gris); }
  .etoile { flex: none; width: 44px; min-height: 44px; background: none; border: 0; font-size: 20px; color: var(--gris); margin-right: -10px; }
  .etoile[aria-pressed='true'] { color: var(--encre); }
  .plus { min-height: 44px; font-size: 14px; }
  .suite { display: flex; justify-content: space-between; margin-top: 16px; }
  .suite .lien, :global(.signet) .lien.gris { min-height: 44px; }
</style>
