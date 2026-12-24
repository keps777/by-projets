<script lang="ts">
  // Le mur : les promesses tenues sont posées, celles à tenir attendent au-dessus.
  import type { Jour } from '@core/types.ts';
  import { aTenir, couper, motDeBrique, tenues } from '../chemin.ts';
  import type { Promesse } from '../modele.ts';
  import { CLAIR, ROUGE, VIDE, trace, type Volume } from './formes.ts';

  let { promesses, choisie, auj }: { promesses: Promesse[]; choisie: string; auj: Jour } = $props();

  const L = 112, H = 48, POSEES_MAX = 10;
  const faites = $derived(tenues(promesses));
  const attente = $derived.by(() => {
    const l = aTenir(promesses);
    // La promesse choisie est toujours dessinée, en rouge, au milieu.
    const c = l.find((p) => p.id === choisie) ?? l[0];
    return c ? [c, ...l.filter((p) => p !== c)] : [];
  });
  /** Trois briques, puis deux, en quinconce, de bas en haut. */
  const places = (n: number) => {
    const out: { x: number; rang: number }[] = [];
    for (let rang = 0; out.length < n; rang++) for (const x of rang % 2 ? [77, 191] : [20, 134, 248]) if (out.length < n) out.push({ x, rang });
    return out;
  };
  const posees = $derived([...faites].slice(0, POSEES_MAX).reverse());
  const vide = $derived(promesses.length === 0);
  const rangs = $derived(vide ? 2 : posees.length ? places(posees.length).at(-1)!.rang + 1 : 0);
  const haut = $derived(vide ? 6 : attente.length ? H + 34 : 0);
  const base = $derived(14 + haut + rangs * H);
  const reste = $derived({ tenues: faites.length - posees.length, attente: Math.max(0, attente.length - 3) });
  const resume = $derived([reste.tenues ? `+ ${reste.tenues} tenue${reste.tenues > 1 ? 's' : ''} plus tôt` : '', reste.attente ? `+ ${reste.attente} à tenir` : ''].filter(Boolean).join(' · '));
  const label = $derived(vide ? 'Un mur encore vide : ta première promesse y sera la première brique'
    : `Un mur de promesses : ${faites.length} tenue${faites.length > 1 ? 's' : ''}, ${attente.length} à tenir`);
</script>

{#snippet brique(x: number, y: number, v: Volume, mot: string, creuse: boolean)}
  <g style="stroke: var(--arete); stroke-linejoin: round" stroke-dasharray={creuse ? '4 4' : undefined}>
    <path d={trace([[x, y], [x + L, y], [x + L, y + H], [x, y + H]])} style:fill={v.face} />
    <path d={trace([[x, y], [x + 16, y - 12], [x + L + 16, y - 12], [x + L, y]])} style:fill={v.dessus} />
    <path d={trace([[x + L, y], [x + L + 16, y - 12], [x + L + 16, y + H - 12], [x + L, y + H]])} style:fill={v.cote} />
  </g>
  <text x={x + L / 2} y={y + 29} style:fill={v.encre}>{mot}</text>
{/snippet}

<svg class="scene" viewBox={`0 0 392 ${base + (resume ? 42 : 24)}`} role="img" aria-label={label}>
  <ellipse cx="196" cy={base} rx="180" ry="18" style="fill: var(--ombre); opacity: 0.6" />
  {#if vide}
    {#each places(5) as p, i (i)}{@render brique(p.x, base - (p.rang + 1) * H, VIDE, '', true)}{/each}
  {:else}
    {#each posees as m, i (m.id)}
      {@const p = places(posees.length)[i]}
      {@render brique(p.x, base - (p.rang + 1) * H, CLAIR, couper(m.texte, 13), false)}
    {/each}
    {#each attente.slice(0, 3) as m, i (m.id)}
      {@render brique([134, 20, 248][i], 14, i === 0 ? ROUGE : VIDE, motDeBrique(m, auj), i > 0)}
    {/each}
    {#if attente.length && rangs}<path d={`M136 ${14 + H + 26}L152 ${14 + H + 14}M244 ${14 + H + 26}L260 ${14 + H + 14}`} style="stroke: var(--arete); stroke-width: 2; stroke-dasharray: 3 5" />{/if}
  {/if}
  {#if resume}<text x="196" y={base + 34} class="resume">{resume}</text>{/if}
</svg>

<style>
  text { text-anchor: middle; font: 600 13px var(--sans); }
  .resume { font-weight: 400; font-size: 12px; fill: var(--gris); }
</style>
