<script lang="ts">
  // Le chemin en serpent : un rond par jour ; celui d'aujourd'hui en rouge.
  import { serpent } from '../projets.ts';
  let { jours, faits, courant, fait }: { jours: number; faits: number; courant: number; /** Aujourd'hui est déjà prié. */ fait: boolean } = $props();

  const X = (col: number) => 46 + col * 50, Y = (ligne: number) => 24 + ligne * 74;
  const cases = $derived(serpent(jours));
  const hauteur = $derived(Y(cases.at(-1)?.ligne ?? 0) + 24);
  /** Le fil jusqu'au jour n, avec un demi-tour d'une ligne à l'autre. */
  const trace = (n: number) => cases.slice(0, n).map((c, i) => {
    if (!i) return `M${X(c.col)} ${Y(c.ligne)}`;
    if (c.ligne === cases[i - 1].ligne) return `H${X(c.col)}`;
    return `A37 37 0 0 ${c.ligne % 2 ? 1 : 0} ${X(c.col)} ${Y(c.ligne)}`;
  }).join('');
</script>

<svg viewBox="0 0 392 {hauteur}" role="img" aria-label="Chemin de {jours} jours, {faits} priés">
  <path d={trace(jours)} fill="none" stroke="var(--cadre)" stroke-width="12" stroke-linecap="round" />
  {#if faits > 1}<path d={trace(faits)} fill="none" stroke="var(--encre)" stroke-width="12" stroke-linecap="round" />{/if}
  {#each cases as c (c.n)}
    {@const prie = c.n <= faits}
    {@const ici = !fait && c.n === courant}
    <circle cx={X(c.col)} cy={Y(c.ligne)} r={ici ? 20 : 15} fill={prie ? 'var(--encre)' : 'var(--papier)'} stroke={ici ? 'var(--rouge)' : prie ? 'var(--papier)' : 'var(--moyen)'} stroke-width={ici ? 4 : 2} />
    <text x={X(c.col)} y={Y(c.ligne) + 4.5} text-anchor="middle" fill={prie ? 'var(--papier)' : ici ? 'var(--encre)' : 'var(--gris)'}>{c.n === jours && !prie ? '★' : c.n}</text>
  {/each}
</svg>

<style>
  svg { display: block; width: 100%; max-width: 392px; height: auto; margin: 0 auto; flex: none; }
  text { font-size: 13px; font-weight: 700; }
</style>
