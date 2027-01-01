<script lang="ts">
  // Les 7 dernières nuits : une barre par jour, du coucher au lever, entre les deux repères visés.
  import { ajouterJours } from '@core/dates.ts';
  import type { Jour } from '@core/types.ts';
  import { coucherVise, duree, ecart, heure, heureDe, minutes, tenue, type Journee, type Reglages } from '../logique.ts';

  let { js, r, fin }: { js: Journee[]; r: Reglages; fin: Jour } = $props();

  const vise = $derived(coucherVise(r));
  // L'axe va de 2 h avant le coucher visé à 3 h après le lever visé, en minutes depuis le coucher visé.
  const debut = -120;
  const bout = $derived(r.duree + 180);
  const x = (m: number) => 34 + ((Math.min(bout, Math.max(debut, m)) - debut) / (bout - debut)) * 250;
  const lettre = new Intl.DateTimeFormat('fr-CA', { weekday: 'narrow', timeZone: 'UTC' });
  const rangs = $derived(Array.from({ length: 7 }, (_, i) => {
    const jour = ajouterJours(fin, i - 6);
    return { jour, j: js.find((y) => y.jour === jour) };
  }));
</script>

<svg viewBox="0 0 342 196" width="100%" role="img" aria-label="Les 7 dernières nuits, du coucher au lever">
  {#each [0, r.duree] as m}<line x1={x(m)} y1="4" x2={x(m)} y2="172" stroke="var(--gris)" stroke-width="1" stroke-dasharray="3 4" />{/each}
  {#each rangs as { jour, j }, i (jour)}
    <text x="6" y={20 + i * 24} font-size="13" fill="var(--gris)">{lettre.format(new Date(`${jour}T12:00:00Z`)).toUpperCase()}</text>
    <rect x="34" y={8 + i * 24} width="250" height="16" rx="8" fill="var(--cadre)" />
    {#each j?.nuits ?? [] as n (n.coucher)}
      {@const de = ecart(heureDe(n.coucher), vise)}
      <rect x={x(de)} y={8 + i * 24} width={Math.max(6, x(de + minutes(n)) - x(de))} height="16" rx="8" fill={j && tenue(j, r) ? 'var(--encre)' : 'var(--gris)'} />
    {/each}
    {#if j}<text x="338" y={20 + i * 24} font-size="12" text-anchor="end" fill="var(--encre)">{duree(j.duree)}</text>{/if}
  {/each}
  <text x={x(0)} y="190" font-size="12" text-anchor="middle" fill="var(--gris)">{heure(vise)}</text>
  <text x={x(r.duree)} y="190" font-size="12" text-anchor="middle" fill="var(--gris)">{heure(r.lever)}</text>
</svg>
<p class="discret">Barre pleine : au lit à l’heure et assez dormi.</p>

<style>
  svg { display: block; }
  p { margin: 8px 0 0; font-size: 12px; }
</style>
