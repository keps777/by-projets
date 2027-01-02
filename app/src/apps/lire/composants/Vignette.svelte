<script lang="ts">
  // Une photo de note, depuis l'appareil ou le serveur.
  import { urlMedia } from '../../../data/media.svelte.ts';
  let { id, grande = false }: { id: string; grande?: boolean } = $props();
  const adresse = $derived(urlMedia(id));
</script>

{#await adresse}
  <span class="vide" class:grande></span>
{:then url}
  {#if url}<img class:grande src={url} alt="Jointe à la note" />{:else}<span class="vide" class:grande>Photo introuvable</span>{/if}
{/await}

<style>
  img, .vide { flex: none; width: 76px; height: 76px; object-fit: cover; border-radius: 10px; background: var(--trait); }
  .vide { display: flex; align-items: center; justify-content: center; font-size: 11px; color: var(--gris); text-align: center; }
  img.grande { width: 100%; height: auto; max-height: 38dvh; object-fit: contain; }
  .vide.grande { width: 100%; height: 120px; }
</style>
