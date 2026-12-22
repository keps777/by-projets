<script lang="ts">
  // La roue de l'année : les dates des miens, aujourd'hui en rouge.
  import type { Jour } from '@core/types.ts';
  import { fractionAnnee, initiale, type Echeance } from '../logique.ts';

  let { jour, dates, noms }: { jour: Jour; dates: Echeance[]; noms: Record<string, string> } = $props();
  const MOIS = ['Janv', 'Févr', 'Mars', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'];
  const pos = (f: number, r: number) => [196 + Math.sin(f * 2 * Math.PI) * r, 164 - Math.cos(f * 2 * Math.PI) * r];
  const prochain = $derived(dates[0]);
  // Deux marques trop proches sur la roue se décalent vers l'intérieur.
  const marques = $derived(dates.slice(0, 14).map((e) => ({ e, f: fractionAnnee(e.jour) })).sort((a, b) => a.f - b.f)
    .reduce<{ e: Echeance; f: number; r: number }[]>((l, m) => { const a = l.at(-1), gene = Math.abs(m.f - fractionAnnee(jour)) < 0.04 || (!!a && m.f - a.f < 0.05 && a.r === 112); l.push({ ...m, r: gene ? 84 : 112 }); return l; }, []));
</script>

<svg viewBox="0 0 392 328" role="img" aria-label="La roue de l’année">
  <circle class="anneau" cx="196" cy="164" r="112" />
  {#each Array.from({ length: 72 }, (_, i) => i / 72) as f (f)}
    {@const [a, b] = pos(f, 106)}{@const [c, d] = pos(f, 118)}
    <line class="cran" x1={a} y1={b} x2={c} y2={d} />
  {/each}
  {#each MOIS as m, i (m)}
    {@const [x, y] = pos((i + 0.5) / 12, 148)}
    <text class="mois" class:fort={Number(jour.slice(5, 7)) === i + 1} {x} y={y + 4}>{m}</text>
  {/each}
  {#each marques as { e, f, r } (e.date.id)}
    {@const [x, y] = pos(f, r)}
    <circle class="marque" class:premier={e === prochain} cx={x} cy={y} r="13" />
    <text class="lettre" class:premier={e === prochain} {x} y={y + 5}>{noms[e.date.proche] ? initiale(noms[e.date.proche]) : '★'}</text>
  {/each}
  {#if true}
    {@const [x, y] = pos(fractionAnnee(jour), 112)}
    <circle class="ici" cx={x} cy={y} r="9" />
  {/if}
  {#if prochain}
    <text class="grand" x="196" y="174">{prochain.dans}</text>
    <text class="sous" x="196" y="198">{prochain.dans > 1 ? 'jours' : 'jour'} avant</text>
    <text class="sous" x="196" y="216">{prochain.date.titre.length > 24 ? prochain.date.titre.slice(0, 23) + '…' : prochain.date.titre}</text>
  {:else}
    <text class="sous" x="196" y="168">Aucune date</text>
  {/if}
</svg>

<style>
  svg { display: block; width: 100%; height: auto; }
  .anneau { fill: none; stroke: var(--cadre); stroke-width: 24; }
  .cran { stroke: var(--gris); opacity: 0.35; }
  text { font-family: var(--sans); text-anchor: middle; fill: var(--gris); }
  .mois { font-size: 12px; }
  .mois.fort { fill: var(--encre); font-weight: 700; }
  .marque { fill: var(--papier); stroke: var(--encre); stroke-width: 1.500; }
  .marque.premier { fill: var(--encre); }
  .lettre { font-family: var(--serif); font-size: 13px; fill: var(--encre); }
  .lettre.premier { fill: var(--papier); }
  .ici { fill: var(--rouge); stroke: var(--papier); stroke-width: 2.500; }
  .grand { font-family: var(--serif); font-size: 72px; fill: var(--encre); }
  .sous { font-size: 13px; }
</style>
