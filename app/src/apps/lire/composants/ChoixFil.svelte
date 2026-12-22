<script lang="ts">
  // Le fil d'une note : un thème libre ; + en crée un.
  let { fils, valeur = $bindable('') }: { fils: string[]; valeur?: string } = $props();
  let nouveau = $state<string | null>(null);
  const tous = $derived(valeur && !fils.includes(valeur) ? [...fils, valeur] : fils);
  function poser() {
    if (nouveau?.trim()) valeur = nouveau.trim();
    nouveau = null;
  }
  const viser = (el: HTMLInputElement) => el.focus();
</script>

<div class="fil">
  <p class="rubrique">Fil</p>
  <div class="l-pilules" role="group" aria-label="Fil">
    {#each tous as f (f)}
      <button type="button" class="l-pilule" aria-pressed={valeur === f} onclick={() => (valeur = valeur === f ? '' : f)}>{f}</button>
    {/each}
    {#if nouveau === null}
      <button type="button" class="l-pilule" aria-label="Nouveau fil" onclick={() => (nouveau = '')}>+</button>
    {:else}
      <input class="champ" bind:value={nouveau} use:viser aria-label="Nom du fil" placeholder="Un thème" onblur={poser} onkeydown={(e) => { if (e.key === 'Enter') poser(); }} />
    {/if}
  </div>
</div>

<style>
  .fil p { margin-bottom: 8px; }
  input { width: 160px; min-height: 40px; }
</style>
