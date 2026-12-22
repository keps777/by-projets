<script lang="ts">
  // Les points du message en ronde autour du sceau (en grille au-delà de huit) : chaque rond se touche pour compléter.
  import type { Snippet } from 'svelte';
  import { enGrille, placesRonde, RONDE } from './vue.ts';

  export interface PointRond { id: string; code: string; libelle: string; valeur: string; ratio: number | null; detail: string }
  let { points, tenus, statut = '', ouvert = null, onouvrir, coins }: {
    points: PointRond[]; tenus: number; statut?: string; ouvert?: string | null; onouvrir: (id: string) => void; coins?: Snippet;
  } = $props();

  const grille = $derived(enGrille(points.map((p) => p.code)));
  const places = $derived(placesRonde(points.length));
  // La moyenne allume le sceau : chaque point compte au plus une fois plein.
  const moyenne = $derived(points.length ? points.reduce((s, p) => s + Math.min(1, p.ratio ?? 0), 0) / points.length : 0);
  const { cx, cy } = RONDE;
  const sur = (a: number, r: number) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  const graduations = Array.from({ length: 60 }, (_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / 60; return `M${sur(a, 66)}L${sur(a, 76)}`; });
  /** Du repère 392 × 414 à la largeur réelle. */
  const u = (v: number) => `${((v / RONDE.largeur) * 100).toFixed(2)}cqw`;
  const TOUR = 2 * Math.PI * 45;
</script>

{#snippet rond(p: PointRond)}
  <span class="disque">
    <svg viewBox="0 0 96 96" aria-hidden="true">
      <circle class="piste" cx="48" cy="48" r="45" />
      {#if p.ratio != null && p.ratio > 0 && p.ratio < 1}<circle class="arc" cx="48" cy="48" r="45" stroke-dasharray="{(TOUR * p.ratio).toFixed(1)} {TOUR.toFixed(1)}" transform="rotate(-90 48 48)" />{/if}
      {#if p.ratio != null && p.ratio >= 1}<circle class="interne" cx="48" cy="48" r="39" />{/if}
    </svg>
    <span class="valeur" class:longue={p.valeur.length > 5}>{p.valeur}</span>
    {#if !grille}<span class="code" class:serre={p.code.length > 6}>{p.code}</span>{/if}
    <span class="plus" aria-hidden="true">+</span>
  </span>
  {#if grille}<span class="code dessous">{p.code}</span>{/if}
{/snippet}

{#snippet bouton(p: PointRond, style: string)}
  <button type="button" class="point" class:tenu={p.ratio != null && p.ratio >= 1} class:libre={p.ratio == null} class:ouvert={ouvert === p.id} {style}
    aria-label="Compléter {p.code} : {p.libelle}, {p.detail}" onclick={() => onouvrir(p.id)}>
    {@render rond(p)}
  </button>
{/snippet}

{#snippet centre()}
  <span class="nombre">{tenus}</span>
  <span class="sur">{points.length ? `tenu${tenus > 1 ? 's' : ''} sur ${points.length}` : 'aucun point'}</span>
  {#if statut}<span class="statut" role="status">{statut}</span>{/if}
{/snippet}

<div class="constellation">
  {#if grille}
    <p class="resume">{@render centre()}</p>
    <div class="grille">
      {#each points as p (p.id)}{@render bouton(p, '')}{/each}
    </div>
    <div class="coins en-ligne">{@render coins?.()}</div>
  {:else}
    <div class="champ">
      <svg class="fond" viewBox="0 0 {RONDE.largeur} {RONDE.hauteur}" aria-hidden="true">
        <circle class="orbite" {cx} {cy} r={RONDE.rayon} />
        <circle class="bord" {cx} {cy} r="84" />
        {#each places as pl, i (i)}
          {#if RONDE.rayon - pl.taille / 2 > 86}<path class="lien-rond" class:plein={(points[i].ratio ?? 0) >= 1} d="M{sur(pl.angle, 82)}L{sur(pl.angle, RONDE.rayon - pl.taille / 2 - 3)}" />{/if}
        {/each}
        {#each graduations as d, i (i)}<path class="graduation" class:plein={i < Math.round(moyenne * 60)} {d} />{/each}
      </svg>
      <p class="centre">{@render centre()}</p>
      {#each points as p, i (p.id)}
        {@const pl = places[i]}
        {@render bouton(p, `position: absolute; left: ${u(pl.x - pl.taille / 2)}; top: ${u(pl.y - pl.taille / 2)}; width: ${u(pl.taille)}; height: ${u(pl.taille)}`)}
      {/each}
    </div>
    <div class="coins">{@render coins?.()}</div>
  {/if}
  {#if points.length}<p class="aide">Touche un rond pour le compléter</p>{/if}
</div>

<style>
  .constellation { display: flex; flex-direction: column; gap: 6px; }
  .champ { container-type: inline-size; position: relative; width: 100%; max-width: 392px; margin: 0 auto; aspect-ratio: 392 / 414; }
  .fond { position: absolute; inset: 0; width: 100%; height: 100%; }
  .orbite { fill: none; stroke: var(--trait); stroke-dasharray: 2 8; }
  .bord { fill: none; stroke: var(--cadre); }
  .lien-rond, .graduation { stroke: var(--trait); stroke-width: 2; fill: none; }
  .graduation { stroke-width: 2.5; }
  .lien-rond.plein, .graduation.plein { stroke: var(--encre); }
  .centre { position: absolute; left: 34.7%; top: 35.5%; width: 30.6%; height: 29%; margin: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
  .nombre { font-family: var(--serif); font-size: 52px; line-height: 0.95; }
  .sur { font-size: 12px; color: var(--gris); }
  .statut { font-size: 12px; font-weight: 700; }
  .point { padding: 0; border: 0; background: none; color: var(--encre); display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 0; transition: transform 0.12s ease; }
  .point:active { transform: scale(0.93); }
  .disque { position: relative; width: 100%; aspect-ratio: 1; border-radius: 50%; background: var(--carte-papier); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; }
  .tenu .disque { background: var(--encre); color: var(--papier); }
  .ouvert .disque { outline: 2px solid var(--encre); outline-offset: 4px; }
  .disque svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .piste { fill: none; stroke: var(--trait); stroke-width: 5; }
  .tenu .piste { stroke: var(--encre); }
  .libre .piste { stroke-dasharray: 4 6; }
  .arc { fill: none; stroke: var(--encre); stroke-width: 5; }
  .interne { fill: none; stroke: var(--papier); stroke-width: 1.5; }
  .valeur { position: relative; font-family: var(--serif); font-size: max(15px, 5.6cqw); line-height: 1.05; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .valeur.longue { font-size: max(13px, 4cqw); }
  .code { position: relative; font-size: 12px; font-weight: 700; letter-spacing: 0.03em; color: var(--gris); max-width: 92%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .code.serre { font-size: 11px; letter-spacing: 0; }
  .tenu .disque .code { color: var(--papier); }
  .plus { position: absolute; right: 0; bottom: 0; width: 22px; height: 22px; border-radius: 11px; border: 1.5px solid var(--encre); background: var(--papier); color: var(--encre); font-size: 16px; font-weight: 600; line-height: 19px; text-align: center; box-sizing: border-box; }
  .grille { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px 8px; }
  .grille .disque { width: min(100%, 74px); }
  .grille .valeur { font-size: 18px; }
  .grille .valeur.longue { font-size: 14px; }
  .code.dessous { max-width: 100%; white-space: normal; overflow-wrap: anywhere; text-align: center; line-height: 1.25; color: var(--encre); letter-spacing: 0; }
  .resume { margin: 0 0 8px; display: flex; align-items: baseline; gap: 8px; }
  .resume .statut { margin-left: auto; font-size: 14px; }
  .coins { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
  .coins:empty { display: none; }
  .coins:not(.en-ligne) { margin-top: -18px; position: relative; pointer-events: none; }
  .coins :global(> *) { pointer-events: auto; }
  .aide { margin: 0; text-align: center; font-size: 12px; color: var(--gris); }
</style>
