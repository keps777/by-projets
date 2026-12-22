<script lang="ts">
  import { onMount } from 'svelte';
  import Verset from '../../composants/Verset.svelte';
  import { VERSETS } from '../../contenu.ts';
  import { changer, ui } from '../../etat.svelte.ts';

  let { temps, part, noirDAbord }: { temps: string; part: number; noirDAbord: boolean } = $props();
  let noir = $state(false);
  onMount(() => { noir = noirDAbord; });
  const soleil = $derived({ x: 196 + 118 * Math.cos(Math.PI * (1 - part)), y: 210 - 118 * Math.sin(Math.PI * (1 - part)) });
  const ARCS = [54, 86, 118, 150, 186];
</script>

<p class="temps">{temps}</p>
<svg viewBox="0 0 392 250" role="img" aria-label="L’aube qu’on attend">
  {#each ARCS as r, k (r)}<path d="M{196 - r} 210A{r} {r} 0 0 1 {196 + r} 210" fill="none" stroke={k < 2 ? 'var(--moyen)' : k < 4 ? 'var(--trait)' : 'var(--cadre)'} stroke-width="1.2" />{/each}
  <path d="M168 210A28 28 0 0 1 224 210Z" fill="var(--encre)" />
  <path d="M0 210H392" stroke="var(--encre)" stroke-width="1.2" />
  <path d="M111 224H281" stroke="var(--moyen)" stroke-width="1.5" /><path d="M146 236H246" stroke="var(--trait)" stroke-width="1.5" /><path d="M172 248H220" stroke="var(--cadre)" stroke-width="1.5" />
  <circle cx={soleil.x.toFixed(1)} cy={soleil.y.toFixed(1)} r="7" fill="var(--rouge)" />
</svg>
<div class="verset"><Verset verset={VERSETS.attente} taille={22} /></div>
<button type="button" class="puce eteindre" onclick={() => (noir = true)}>Éteindre l’écran</button>
<input class="ligne-ecrite pousse" aria-label="J’entends" placeholder="J’entends…" enterkeyhint="done" value={ui.priere?.entendu ?? ''} oninput={(e) => changer({ entendu: e.currentTarget.value })} />

{#if noir}
  <button type="button" class="noir-total" aria-label="Rallumer l’écran" onclick={() => (noir = false)}>
    <span class="compte">{temps}</span><span>Touche pour rallumer</span>
  </button>
{/if}

<style>
  .temps { margin: 20px 0 8px; text-align: center; font-family: var(--serif); font-size: 92px; line-height: 1; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
  svg { display: block; width: 100%; flex: none; }
  .verset { margin-top: 12px; }
  .eteindre { align-self: center; margin-top: 14px; min-height: 40px; flex: none; }
  .pousse { margin-top: auto; }
  .noir-total { position: fixed; inset: 0; z-index: 30; border: 0; background: #000; color: #3c3c3e; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 40vh 0 10vh; font-size: 12px; }
  .noir-total:active { transform: none; }
  .compte { font-family: var(--serif); font-size: 72px; font-variant-numeric: tabular-nums; }
</style>
