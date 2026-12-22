<script lang="ts">
  // Un soleil de points (tournesol) avec un nombre au centre : les grâces, les jours portés.
  import { grain } from '../dessins.ts';
  let { n, taille = 280, r0 = 66, rmax = 3.6, etiquette, rouge = false, fantome = 0, centre = '', sous = '', grand = 56 }: {
    n: number; taille?: number; r0?: number; rmax?: number; etiquette: string;
    /** Un point rouge en haut : « tu es ici ». */
    rouge?: boolean;
    /** Sans rien encore : des places vides, en filet. */
    fantome?: number; centre?: string; sous?: string; grand?: number;
  } = $props();
  const m = $derived(taille / 2);
  // Avec peu de points, les places vides restent en filet : le ciel se remplit.
  const points = $derived(grain(Math.max(n, fantome), m - 8, r0, m, rmax));
  const TONS = ['var(--encre)', 'var(--gris)', 'var(--moyen)'];
</script>

<div class="ciel" style:width="{taille}px" style:height="{taille}px">
  <svg viewBox="0 0 {taille} {taille}" role="img" aria-label={etiquette}>
    {#each points as p, i (i)}<circle cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={(i < n && n < fantome ? Math.max(p.r, rmax * 0.8) : p.r).toFixed(1)} fill={i < n ? TONS[p.ton] : 'var(--trait)'} />{/each}
    {#if rouge}<circle cx={m} cy="6" r="5" fill="var(--rouge)" />{/if}
  </svg>
  {#if centre}
    <div class="dedans"><span style:font-size="{grand}px">{centre}</span>{#if sous}<small>{sous}</small>{/if}</div>
  {/if}
</div>

<style>
  .ciel { position: relative; margin: 0 auto; flex: none; max-width: 100%; }
  svg { display: block; width: 100%; height: 100%; }
  .dedans { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
  span { font-family: var(--serif); line-height: 1; }
  small { margin-top: 6px; font-size: 12px; color: var(--gris); }
</style>
