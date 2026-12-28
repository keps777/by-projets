<script lang="ts">
  // Un nombre qu'on règle avec − et +, ou qu'on tape.
  let { valeur, nom, pas = 1, onchange }: { valeur: number; nom: string; pas?: number; onchange: (n: number) => void } = $props();
  const borne = (n: number) => Math.max(0, Math.min(100_000, Math.round(n) || 0));
</script>

<div class="compteur">
  <button type="button" aria-label="Moins : {nom}" disabled={valeur <= 0} onclick={() => onchange(borne(valeur - pas))}>−</button>
  <input type="number" inputmode="numeric" min="0" aria-label={nom} value={valeur} onchange={(e) => onchange(borne(Number(e.currentTarget.value)))} />
  <button type="button" aria-label="Plus : {nom}" onclick={() => onchange(borne(valeur + pas))}>+</button>
</div>

<style>
  .compteur { display: flex; align-items: center; gap: 8px; }
  button { flex: none; width: 48px; height: 48px; border-radius: 14px; border: 1px solid var(--r-bord); background: var(--r-touche); box-shadow: 0 4px 0 var(--r-tranche); color: var(--encre); font-size: 22px; }
  button:active:not(:disabled) { transform: translateY(3px); box-shadow: 0 1px 0 var(--r-tranche); }
  button:disabled { opacity: 0.35; }
  input { width: 100%; min-width: 0; height: 48px; box-sizing: border-box; text-align: center; border: 0; background: none; color: var(--encre); font: 500 28px var(--serif); -moz-appearance: textfield; appearance: textfield; }
  input::-webkit-inner-spin-button { display: none; }
</style>
