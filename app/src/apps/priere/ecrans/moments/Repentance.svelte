<script lang="ts">
  // « Dis-Lui. » Ce qu'on confesse reste dans ce champ : jamais enregistré, ni ici ni ailleurs.
  import { onMount } from 'svelte';
  import Verset from '../../composants/Verset.svelte';
  import { VERSETS } from '../../contenu.ts';
  import { changer, ui } from '../../etat.svelte.ts';

  let { geste = $bindable() }: { geste: { label: string; faire: () => void } | null } = $props();
  let confession = $state('');
  const pardonne = $derived(!!ui.priere?.pardonne);

  $effect(() => {
    geste = pardonne ? null : { label: 'Recevoir le pardon', faire: () => { confession = ''; changer({ pardonne: true }); } };
  });
  onMount(() => () => { geste = null; });

  const TRAITS = [[36, [54, 30, 78, 40, 62], 'var(--cadre)'], [68, [36, 90, 44, 58], 'var(--cadre)'], [100, [66, 42, 30, 84, 46], 'var(--trait)'], [132, [48, 72, 56, 34], 'var(--moyen)']] as const;
  const mots = (l: readonly number[]) => l.map((w, i) => ({ w, x: 26 + l.slice(0, i).reduce((t, v) => t + v + 11, 0) }));
</script>

{#if pardonne}
  <div class="pardon">
    <svg width="120" height="150" viewBox="0 0 120 150" aria-hidden="true"><path d="M60 6V144M20 46H100" stroke="var(--encre)" stroke-width="2" /></svg>
    <h2>Pardonné.</h2>
  </div>
  <div class="verset"><Verset verset={VERSETS.pardon} /></div>
{:else}
  <h2 class="titre">Dis-Lui.</h2>
  <div class="feuille">
    <svg viewBox="0 0 392 150" aria-hidden="true">
      {#each TRAITS as [y, l, couleur] (y)}{#each mots(l) as m (m.x)}<rect x={m.x} y={y - 12} width={m.w} height="8" rx="4" fill={couleur} />{/each}{/each}
    </svg>
    <textarea aria-label="Ce que je confesse" placeholder="Seigneur, j’ai…" autocomplete="off" bind:value={confession}></textarea>
    <p class="petit">Jamais enregistré.</p>
  </div>
  <div class="verset"><Verset verset={VERSETS.sonde} taille={22} /></div>
{/if}

<style>
  h2 { margin: 0; font-family: var(--serif); font-weight: 500; }
  .titre { margin-top: 14px; font-size: 42px; }
  .feuille { flex: none; margin-top: 16px; border: 1px solid var(--trait); border-radius: 20px; padding: 0 0 14px; }
  svg { display: block; }
  .feuille svg { width: 100%; }
  textarea { display: block; width: 100%; box-sizing: border-box; height: 120px; resize: none; border: 0; outline: none; background: transparent; color: var(--encre); padding: 4px 24px; font-family: var(--serif); font-size: 24px; line-height: 1.3; }
  .petit { margin: 0; padding: 0 24px; }
  .verset { margin-top: 28px; }
  .pardon { min-height: 300px; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .pardon h2 { margin-top: 28px; font-size: 56px; line-height: 1; }
</style>
