<script lang="ts">
  // La ligne des étapes, facultative : retoucher l'étape choisie l'efface.
  import { ETAPES, type Etape } from '../modele.ts';
  let { etape, onchoisir }: { etape?: Etape; onchoisir: (e: Etape | undefined) => void } = $props();
  const rang = $derived(ETAPES.findIndex((x) => x.id === etape));
</script>

<div class="carte etapes" role="group" aria-label="Étape (facultative)">
  {#each ETAPES as x, i (x.id)}
    <button type="button" class:passe={i < rang} class:ici={i === rang} aria-pressed={i === rang} onclick={() => onchoisir(i === rang ? undefined : x.id)}>
      <span class="point"></span>{x.nom}
    </button>
  {/each}
</div>

<style>
  .etapes { display: grid; grid-template-columns: repeat(4, 1fr); padding: 10px 6px 8px; margin-top: 6px; }
  button { position: relative; display: flex; flex-direction: column; align-items: center; gap: 8px; min-height: 52px; background: none; border: 0; padding: 0; font-size: 12px; }
  .etapes button { color: var(--gris); }
  .etapes button.ici { color: var(--encre); font-weight: 700; }
  .point { height: 18px; width: 14px; position: relative; }
  .point::after { content: ''; position: absolute; top: 3px; left: 1px; width: 12px; height: 12px; border-radius: 9px; box-sizing: border-box; border: 1.500px solid var(--gris); background: var(--carte-papier); z-index: 1; }
  .passe .point::after { background: var(--encre); border-color: var(--encre); }
  .ici .point::after { top: 0; left: -2px; width: 18px; height: 18px; background: var(--rouge); border-color: var(--rouge); }
  button + button::before { content: ''; position: absolute; top: 8px; right: 50%; width: 100%; border-top: 1.500px dashed var(--gris); opacity: 0.6; }
  button.passe + button::before, button.passe::before, button.ici::before { border-top: 2px solid var(--encre); opacity: 1; }
</style>
