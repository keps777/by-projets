<script lang="ts">
  // Un carré par jour d'une campagne datée, plein les jours où une action a été faite.
  import { joursDeCampagne, type Resume } from '../logique.ts';
  let { r }: { r: Resume } = $props();
  const jours = $derived(joursDeCampagne(r) ?? []);
  const faits = $derived(jours.filter(Boolean).length);
</script>

<span class="carres" role="img" aria-label="{faits} jour{faits > 1 ? 's' : ''} d’action sur {jours.length}">
  {#each jours as fait, i (i)}<span class:fait></span>{/each}
</span>
<span class="petit">{jours.length} jour{jours.length > 1 ? 's' : ''}, {faits} avec une action</span>

<style>
  .carres { display: grid; grid-template-columns: repeat(20, minmax(0, 1fr)); gap: 5px; margin-bottom: 8px; }
  .carres span { aspect-ratio: 1; border-radius: 3px; background: var(--cadre); }
  .carres span.fait { background: var(--encre); }
</style>
