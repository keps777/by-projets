<script lang="ts">
  // La balance de « Puis-je ? » : l'achat d'un côté, ce qui reste à vivre de l'autre.
  import { dollars } from '../logique/argent.ts';
  import Bloc from './Bloc.svelte';

  let { achat, reste }: { achat: number; reste: number } = $props();
  const pente = $derived(achat + reste > 0 ? Math.round(((achat - reste) / Math.max(achat, reste)) * 30) : 0);
  const gauche = $derived(92 + pente), droite = $derived(92 - pente);
  const cote = (c: number) => (c <= 0 ? 0 : Math.round(30 + 50 * Math.min(1, c / Math.max(achat, reste, 1))));
</script>

<svg class="dessin" viewBox="0 0 392 300" role="img" aria-label={`Achat ${dollars(achat)}, à vivre ${dollars(reste)}`}>
  <Bloc x={136} y={268} w={112} h={12} p={20} ton="sombre" />
  <Bloc x={188} y={92} w={14} h={176} p={12} ton="sombre" />
  <path d="M78 {gauche}L314 {droite}" stroke="var(--encre)" stroke-width="8" stroke-linecap="round" />
  <circle cx="196" cy="92" r="15" fill="var(--carte-papier)" stroke="var(--encre)" stroke-width="4" />
  {#each [{ x: 78, y: gauche, c: achat, nom: 'Achat', ton: 'clair' as const }, { x: 314, y: droite, c: reste, nom: 'À vivre', ton: 'sombre' as const }] as plateau (plateau.nom)}
    {@const bas = plateau.y + 100}
    <path d="M{plateau.x} {plateau.y}l-56 {100}M{plateau.x} {plateau.y}l56 {100}" stroke="var(--sombre)" stroke-width="1.5" fill="none" />
    <ellipse cx={plateau.x} cy={bas} rx="66" ry="12" fill="var(--cadre)" stroke="var(--sombre)" />
    {#if cote(plateau.c)}<Bloc x={plateau.x - cote(plateau.c) / 2 - 6} y={bas - cote(plateau.c)} w={cote(plateau.c)} h={cote(plateau.c)} p={14} ton={plateau.ton} />{/if}
    <text class="serif-titre" x={plateau.x} y={bas + 40} font-size="28" text-anchor="middle" fill="var(--encre)">{dollars(plateau.c)}</text>
    <text x={plateau.x} y={bas + 58} font-size="13" text-anchor="middle" fill="var(--gris)">{plateau.nom}</text>
  {/each}
</svg>
