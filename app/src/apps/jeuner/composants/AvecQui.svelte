<script lang="ts">
  let { avec = $bindable(), accompagne = $bindable() }: { avec: string; accompagne: boolean } = $props();
</script>

<p class="rubrique etiq">Avec qui</p>
<div class="choix deux" role="group" aria-label="Avec qui">
  <button type="button" aria-pressed={!accompagne} onclick={() => (accompagne = false)}>Seul avec Dieu</button>
  <button type="button" aria-pressed={accompagne} onclick={() => (accompagne = true)}>Avec d’autres</button>
</div>
{#if accompagne}<input class="champ prenoms" aria-label="Prénoms" placeholder="Leurs prénoms" maxlength="60" bind:value={avec} />{/if}

<style>
  .prenoms { margin-top: 8px; }
</style>
