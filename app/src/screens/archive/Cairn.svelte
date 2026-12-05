<script lang="ts">
  /** Cairn d'Ébenézer : une pierre par accompli, empilées en pyramide, la plus récente au sommet (elle brille). Couleur = rubrique. */
  let { couleurs, total }: { couleurs: string[]; total: number } = $props();

  const MAX = 28;
  const pierres = $derived(couleurs.slice(0, MAX));
  /** Lignes du haut vers le bas : 1, 2, 3… pierres ; la dernière est partielle (centrée). */
  const lignes = $derived.by(() => {
    const res: string[][] = []; let i = 0;
    for (let r = 1; i < pierres.length; r++) { res.push(pierres.slice(i, i + r)); i += r; }
    return res;
  });
  const LARG = 34, HAUT = 21;
  const largeur = $derived(Math.max(1, lignes.length ? Math.max(...lignes.map((l) => l.length)) : 1) * LARG + 12);
  const hauteur = $derived(Math.max(1, lignes.length) * HAUT + 14);
  const alea = (i: number, k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1; // petites variations stables
</script>

<svg class="cairn" viewBox="0 0 {largeur} {hauteur}" width={largeur} height={hauteur} role="img" aria-label="{total} pierre{total > 1 ? 's' : ''} de mémorial">
  <defs>
    <radialGradient id="reflet" cx="35%" cy="25%" r="75%"><stop offset="0%" stop-color="#fff" stop-opacity=".55" /><stop offset="55%" stop-color="#fff" stop-opacity="0" /></radialGradient>
    <radialGradient id="ombre" cx="50%" cy="100%" r="80%"><stop offset="0%" stop-color="#000" stop-opacity=".0" /><stop offset="100%" stop-color="#000" stop-opacity=".45" /></radialGradient>
    <filter id="lueur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2" /></filter>
  </defs>
  {#if !lignes.length}
    <ellipse cx={largeur / 2} cy={hauteur - 12} rx="15" ry="9" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="2" stroke-dasharray="4 4" />
  {/if}
  {#each lignes as ligne, r (r)}
    {#each ligne as c, k (k)}
      {@const idx = (r * (r + 1)) / 2 + k}
      {@const cx = largeur / 2 + (k - (ligne.length - 1) / 2) * LARG + (alea(idx, 1) - 0.5) * 3}
      {@const cy = 12 + r * HAUT + (alea(idx, 2) - 0.5) * 2}
      {@const rx = 15 + alea(idx, 3) * 3}
      {@const ry = 9 + alea(idx, 4) * 2.2}
      {@const rot = (alea(idx, 5) - 0.5) * 14}
      <g transform="rotate({rot} {cx} {cy})">
        {#if idx === 0}<ellipse {cx} {cy} rx={rx + 3} ry={ry + 3} fill={c} opacity=".55" filter="url(#lueur)" />{/if}
        <ellipse {cx} cy={cy + 1.6} {rx} {ry} fill="#000" opacity=".28" />
        <ellipse {cx} {cy} {rx} {ry} fill={c} />
        <ellipse {cx} {cy} {rx} {ry} fill="url(#ombre)" />
        <ellipse {cx} {cy} {rx} {ry} fill="url(#reflet)" />
      </g>
    {/each}
  {/each}
</svg>

<style>
  .cairn { display: block; max-width: 100%; height: auto; color: var(--muted); overflow: visible; }
</style>
