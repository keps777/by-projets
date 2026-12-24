<script lang="ts">
  // Les trois portes : celle qu'on a choisie est ouverte, avec son point rouge.
  import type { Porte } from '../portails/publier.ts';

  let { porte, sous, onchoisir }: { porte: Porte; sous: Record<Porte, string>; onchoisir: (p: Porte) => void } = $props();
  const PORTES: { id: Porte; nom: string; x: number }[] = [{ id: 'publier', nom: 'Publier', x: 14 }, { id: 'repondre', nom: 'Répondre', x: 142 }, { id: 'regarder', nom: 'Regarder', x: 270 }];
  const w = 108, h = 186, y = 24;
  const touche = (e: KeyboardEvent, p: Porte) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onchoisir(p); } };
</script>

<svg class="scene" viewBox="0 0 392 306" role="group" aria-label="Trois portes : publier, répondre, regarder. Ouverte : {PORTES.find((p) => p.id === porte)?.nom}">
  {#each PORTES as { id, nom, x } (id)}
    {@const ouverte = porte === id}
    <g role="button" tabindex="0" aria-label="{nom}, {sous[id]}" aria-pressed={ouverte} onclick={() => onchoisir(id)} onkeydown={(e) => touche(e, id)}>
      <path class="doux-1" d="M{x - 7} {y + h}V{y + 52}A{w / 2 + 7} {w / 2 + 7} 0 0 1 {x + w + 7} {y + 52}V{y + h}Z" />
      <path class={ouverte ? 'fort-1' : 'creux'} d="M{x} {y + h}V{y + 54}A{w / 2} {w / 2} 0 0 1 {x + w} {y + 54}V{y + h}Z" />
      {#if ouverte}
        <path class="moyen-1" d="M{x} {y + 54}L{x + 30} {y + 40}V{y + h + 18}L{x} {y + h}Z" />
        <path class="fort-2" d="M{x + 30} {y + h + 18}L{x + w} {y + h}H{x}Z" />
        <circle class="rouge-1" cx={x + w / 2} cy={y - 14} r="7" />
      {:else}
        <path class="rainure" d="M{x + 16} {y + h - 12}V{y + 60}A{w / 2 - 16} {w / 2 - 16} 0 0 1 {x + w - 16} {y + 60}V{y + h - 12}" />
        <circle class="moyen-1" cx={x + w - 22} cy={y + 118} r="5" />
      {/if}
      <path class="doux-2" d="M{x - 14} {y + h + 20}H{x + w + 14}L{x + w + 7} {y + h}H{x - 7}Z" />
      <path class="doux-3" d="M{x - 14} {y + h + 20}H{x + w + 14}v8H{x - 14}Z" />
      <text class="titre" x={x + w / 2} y={y + h + 54} text-anchor="middle" font-size="21">{nom}</text>
      <text class="gris" x={x + w / 2} y={y + h + 73} text-anchor="middle" font-size="12">{sous[id]}</text>
    </g>
  {/each}
</svg>

<style>
  .scene .rainure { fill: none; stroke: var(--doux-1); stroke-width: 2; }
</style>
