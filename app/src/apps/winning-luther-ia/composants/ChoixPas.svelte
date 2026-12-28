<script lang="ts">
  // Le prochain pas : propositions selon l'étape, texte libre, date facultative.
  import { SUITES, type Etape } from '../modele.ts';

  let { etape, texte = $bindable(''), jour = $bindable('') }: { etape: Etape; texte?: string; jour?: string } = $props();
</script>

<div class="wl-puces" role="group" aria-label="Propositions">
  {#each SUITES[etape] as s (s)}<button type="button" class="puce" aria-pressed={texte === s} onclick={() => (texte = texte === s ? '' : s)}>{s}</button>{/each}
</div>
<label class="wl-champ">Prochain pas<input class="champ" bind:value={texte} maxlength="60" autocomplete="off" /></label>
<label class="wl-champ">Quand (facultatif)<input class="champ" type="date" bind:value={jour} /></label>
