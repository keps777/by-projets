<script lang="ts">
  // L'année en deux anneaux : un segment par paie, la dîme dehors, les offrandes dedans.
  import type { Jour } from '@core/types.ts';
  import { anneau } from './geometrie.ts';

  let { paies, dime, offrande, courante, total, annee }: { paies: Jour[]; dime: Set<Jour>; offrande: Set<Jour>; courante: Jour; total: string; annee: string } = $props();
  const n = $derived(paies.length || 26);
  const cases = $derived(Array.from({ length: n }, (_, i) => {
    const a = (i * 360) / n + 0.7, b = ((i + 1) * 360) / n - 0.7, jour = paies[i] ?? String(i);
    const couleur = (fait: boolean, encre: string) => (fait ? encre : jour === courante ? 'var(--rouge)' : 'var(--cadre)');
    return { jour, dehors: anneau(196, 190, 142, 186, a, b), dedans: anneau(196, 190, 112, 136, a, b), f1: couleur(dime.has(jour), 'var(--encre)'), f2: couleur(offrande.has(jour), 'var(--sombre)') };
  }));
</script>

<svg class="dessin" viewBox="0 0 392 390" role="img" aria-label={`${total} donnés en ${annee}`}>
  {#each cases as c (c.jour)}
    <path d={c.dehors} transform="translate(0 7)" fill="var(--trait)" /><path d={c.dehors} fill={c.f1} />
    <path d={c.dedans} transform="translate(0 6)" fill="var(--trait)" /><path d={c.dedans} fill={c.f2} />
  {/each}
  <text class="serif-titre" x="196" y="196" font-size={total.length > 8 ? 36 : 46} text-anchor="middle" fill="var(--encre)">{total}</text>
  <text x="196" y="222" font-size="14" text-anchor="middle" fill="var(--gris)">donnés en {annee}</text>
</svg>
