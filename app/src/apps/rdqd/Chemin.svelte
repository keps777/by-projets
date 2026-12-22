<script lang="ts">
  // La route du projet : une station par chapitre (ou par rencontre) ; la rouge dit « tu es ici ».
  import { LARGEUR, hauteur, station, trace } from './chemin.ts';

  let { n, faits, ici, jalons = {}, lien, label }: {
    n: number; faits: ReadonlySet<number>; ici: number | null; jalons?: Record<number, string>;
    /** Adresse d'une station (absente : elle ne se touche pas). */ lien?: (k: number) => string; label: (k: number) => string;
  } = $props();

  const h = $derived(hauteur(n));
  const stations = $derived(Array.from({ length: n }, (_, i) => ({ k: i + 1, ...station(i + 1, n) })));
  const avance = $derived(ici ?? (faits.size ? n : 0));
  const ancre = (x: number) => (x > 340 ? 'end' : x < 50 ? 'start' : 'middle');
  const decale = (x: number) => (x > 340 ? x + 18 : x < 50 ? x - 18 : x);
</script>

{#snippet rond(s: { k: number; x: number; y: number })}
  {#if s.k === ici}
    <circle cx={s.x} cy={s.y} r="25" fill="var(--papier)" /><circle cx={s.x} cy={s.y} r="20" fill="var(--rouge)" />
  {:else}
    <circle cx={s.x} cy={s.y} r="15" fill={faits.has(s.k) ? 'var(--encre)' : 'var(--carte-papier)'} stroke={faits.has(s.k) ? 'none' : 'var(--moyen)'} stroke-width="1.5" />
  {/if}
  <text x={s.x} y={s.y + (s.k === ici ? 6 : 4.4)} text-anchor="middle" font-size={s.k === ici ? 17 : 12} font-weight="700"
    fill={s.k === ici || faits.has(s.k) ? 'var(--papier)' : 'var(--gris)'}>{s.k}</text>
{/snippet}

<svg viewBox={`-12 0 ${LARGEUR + 24} ${h}`} role="group" aria-label={`Le chemin : ${n} étapes`}>
  <path d={trace(n, n)} transform="translate(0 7)" fill="none" stroke="var(--ombre)" stroke-width="20" stroke-linecap="round" />
  <path d={trace(n, n)} fill="none" stroke="var(--trait)" stroke-width="20" stroke-linecap="round" />
  <path d={trace(n, n)} fill="none" stroke="var(--moyen)" stroke-width="1.5" stroke-dasharray="3 8" />
  {#if avance > 1}<path d={trace(avance, n)} fill="none" stroke="var(--encre)" stroke-width="8" stroke-linecap="round" />{/if}
  {#each stations as s (s.k)}
    {#if lien}
      <a href={lien(s.k)} aria-label={label(s.k)}><circle cx={s.x} cy={s.y} r="23" fill="transparent" />{@render rond(s)}</a>
    {:else}
      <g role="img" aria-label={label(s.k)}>{@render rond(s)}</g>
    {/if}
    {#if jalons[s.k]}<text x={decale(s.x)} y={s.y + 39} text-anchor={ancre(s.x)} class="jalon" fill={faits.has(s.k) ? 'var(--encre)' : 'var(--gris)'}>{jalons[s.k]}</text>{/if}
  {/each}
</svg>

<style>
  svg { display: block; width: 100%; overflow: visible; }
  text { font-family: var(--sans); }
  .jalon { font-family: var(--serif); font-size: 15px; }
</style>
