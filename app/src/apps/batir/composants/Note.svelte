<script lang="ts">
  // Un champ qui se garde tout seul : en le quittant, en changeant d'écran ou d'application.
  import { onDestroy, untrack } from 'svelte';
  let { titre, valeur, garder, placeholder = '' }: { titre: string; valeur: string; garder: (v: string) => void; placeholder?: string } = $props();

  // Fixé à la création : ce champ écrit toujours au même endroit (recréé avec {#key} quand la carte change).
  const ecrire = untrack(() => garder);
  let brouillon: string | null = $state(null);
  function fixer() {
    if (brouillon === null) return;
    const v = brouillon;
    brouillon = null;
    ecrire(v.trim());
  }
  onDestroy(fixer);
</script>

<svelte:window onpagehide={fixer} />
<svelte:document onvisibilitychange={fixer} />

<label class="ecrit">
  <span class="etiquette">{titre}</span>
  <textarea class="champ" rows="2" maxlength="2000" {placeholder} value={brouillon ?? valeur} oninput={(e) => (brouillon = e.currentTarget.value)} onchange={fixer} onblur={fixer}></textarea>
</label>
