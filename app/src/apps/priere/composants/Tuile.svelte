<script lang="ts">
  // Un onglet de prière : toucher le rend actif, et il se remplit d'encre tant qu'on y prie.
  let { nom, temps, detail = '', part, actif, enCours, onclick }: { nom: string; temps: string; detail?: string; part: number; actif: boolean; enCours: boolean; onclick: () => void } = $props();
  // Dès qu'il est touché, l'onglet actif montre un fond : on voit qu'on y est.
  const niveau = $derived(Math.round(100 * Math.min(1, actif ? Math.max(0.16, part) : part)));
</script>

<button type="button" class="tuile" class:actif class:vit={actif && enCours} aria-pressed={actif} aria-label={[nom, temps, detail, actif ? (enCours ? 'en prière' : 'en pause') : ''].filter(Boolean).join(', ')} {onclick}>
  {#snippet contenu()}
    <span class="nom sf">{nom}</span>
    <span class="bas"><b>{temps}</b>{#if detail}<small>{detail}</small>{/if}</span>
  {/snippet}
  <span class="face">{@render contenu()}</span>
  <span class="face pleine" aria-hidden="true" style:clip-path="inset({100 - niveau}% 0 0 0)">{@render contenu()}</span>
  {#if actif && niveau < 100}
    <span class="vague" aria-hidden="true" style:bottom="calc({niveau}% - 1px)">
      <svg viewBox="0 0 240 8" preserveAspectRatio="none"><path d="M0 8V4Q15 0 30 4T60 4T90 4T120 4T150 4T180 4T210 4T240 4V8Z" /></svg>
    </span>
  {/if}
  {#if actif}<i class="point" aria-hidden="true"></i>{/if}
</button>

<style>
  .tuile { position: relative; height: 98px; min-width: 0; padding: 0; overflow: hidden; border: 1px solid var(--trait); border-radius: 16px; background: var(--carte-papier); color: var(--encre); text-align: left; }
  .actif { border: 2px solid var(--encre); }
  .face { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 9px 10px; }
  .pleine { background: var(--cadre); color: var(--encre); transition: clip-path 1s linear; }
  .actif .pleine { background: var(--encre); color: var(--papier); }
  .nom { font-size: 16px; font-weight: 500; line-height: 1.12; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; padding-right: 8px; }
  .bas { display: flex; align-items: baseline; justify-content: space-between; gap: 4px; }
  b { font-size: 17px; font-weight: 600; font-variant-numeric: tabular-nums; }
  small { font-size: 11px; opacity: 0.75; white-space: nowrap; }
  .vague { position: absolute; left: 0; right: 0; height: 7px; overflow: hidden; transition: bottom 1s linear; pointer-events: none; }
  .vague svg { display: block; width: 200%; height: 100%; fill: var(--encre); }
  .vit .vague svg { animation: couler 2.4s linear infinite; }
  .point { position: absolute; top: 8px; right: 8px; width: 9px; height: 9px; border-radius: 5px; background: var(--rouge); }
  .vit .point { animation: battre 1.6s ease-in-out infinite; }
  @keyframes couler { to { transform: translateX(-50%); } }
  @keyframes battre { 50% { opacity: 0.55; } }
  @media (prefers-reduced-motion: reduce) { .vit .vague svg, .vit .point { animation: none; } .pleine, .vague { transition: none; } }
</style>
