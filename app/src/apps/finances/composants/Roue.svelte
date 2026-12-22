<script lang="ts">
  // Les 14 jours de la période : passés en encre, aujourd'hui en rouge, à venir en creux.
  import { ajouterJours, ecartJours } from '@core/dates.ts';
  import type { Jour } from '@core/types.ts';
  import { anneau, point } from './geometrie.ts';

  let { debut, jour, centre, legende, description }: { debut: Jour; jour: Jour; centre: string; legende: string; description: string } = $props();
  const ici = $derived(ecartJours(debut, jour));
  const cases = $derived(Array.from({ length: 14 }, (_, i) => {
    const a = (i * 360) / 14 + 0.8, b = ((i + 1) * 360) / 14 - 1.2;
    const [x, y] = point(196, 170, 143, (a + b) / 2);
    return { i, d: anneau(196, 170, 118, i === ici ? 176 : 168, a, b), x, y: y + 5, numero: Number(ajouterJours(debut, i).slice(8)) };
  }));
</script>

<svg class="dessin" viewBox="0 0 392 352" role="img" aria-label={description}>
  {#each cases as c (c.i)}<path d={c.d} transform="translate(0 9)" fill={c.i <= ici ? 'var(--sombre)' : 'var(--carte-papier)'} />{/each}
  {#each cases as c (c.i)}
    <path d={c.d} fill={c.i < ici ? 'var(--encre)' : c.i === ici ? 'var(--rouge)' : 'var(--cadre)'} />
    <text x={c.x} y={c.y} font-size="15" font-weight="600" text-anchor="middle" fill={c.i <= ici ? 'var(--papier)' : 'var(--gris)'}>{c.numero}</text>
  {/each}
  <circle cx="196" cy="177" r="100" fill="var(--cadre)" />
  <circle cx="196" cy="170" r="100" fill="var(--carte-papier)" stroke="var(--trait)" />
  <text class="serif-titre" x="196" y="190" font-size={centre.length > 6 ? 48 : centre.length > 4 ? 62 : 76} text-anchor="middle" fill="var(--encre)">{centre}</text>
  <text x="196" y="222" font-size="15" text-anchor="middle" fill="var(--gris)">{legende}</text>
</svg>
